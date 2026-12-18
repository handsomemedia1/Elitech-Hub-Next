import { NextResponse, after } from 'next/server';
import { approve, createDraft, reviseLatest, sendTest, skip, tellElijah } from '@/lib/newsletter/flow';
import { supabaseAdmin } from '@/lib/supabase-server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { 
    sendTelegramPing, 
    editMessageText, 
    answerCallbackQuery, 
    sendChatAction 
} from '@/lib/telegram';
import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { getNextClassLine, getSiteFacts } from '@/lib/site-knowledge';

const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '1141577136';

// Newsletter work (writing with Gemini, sending email) runs after Telegram gets
// its answer, so Telegram doesn't time out and resend the update.
export const maxDuration = 300;

// AI Integration via Vercel AI SDK (Groq Provider setup)
const groq = createOpenAI({
  apiKey: process.env.GROQ_API_KEY || 'dummy_key',
  baseURL: 'https://api.groq.com/openai/v1',
});

// Basic system prompt for the Telegram bot assistant
const SYSTEM_PROMPT = `You are Elitech Hub's internal AI Assistant, talking directly to the master Admin.
Be concise, extremely helpful, and professional. Use the reference facts below for anything about programmes, prices and services.
You cannot see live LMS or CRM data in this chat. If asked for numbers you were not given, say so; never make them up.`;

// Telegram echoes the `secret_token` passed to setWebhook in this header on every
// update. Without it, anyone could POST a forged update (with a spoofed from.id)
// and trigger admin commands such as /lockdown. Fail closed if it isn't configured.
function isFromTelegram(req: Request): boolean {
    const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
    const received = req.headers.get('x-telegram-bot-api-secret-token');
    if (!expected || !received) return false;
    const a = Buffer.from(expected);
    const b = Buffer.from(received);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
    if (!isFromTelegram(req)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const update = await req.json();
        
        // 1. Handle Inline Keyboard Button Clicks (Callback Queries)
        if (update.callback_query) {
            const query = update.callback_query;
            const data = query.data; // e.g. "approve_post:12345"
            const fromId = query.from.id;

            // Security: Only allow the Admin to click buttons
            if (String(fromId) !== ADMIN_CHAT_ID) {
                await answerCallbackQuery(query.id, "Unauthorized. Only the Admin can do this.");
                return NextResponse.json({ success: true });
            }

            if (data.startsWith('nl_')) {
                const [action, id] = data.split(':');
                await answerCallbackQuery(query.id, action === 'nl_ok' ? 'Approving…' : action === 'nl_test' ? 'Sending a test…' : 'Skipping…');
                after(async () => {
                    try {
                        const result = action === 'nl_ok' ? await approve(id) : action === 'nl_test' ? await sendTest(id) : await skip(id);
                        if (action !== 'nl_test') {
                            await editMessageText(query.message.chat.id, query.message.message_id, (query.message.text || 'Newsletter draft').slice(0, 3500).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + `\n\n<b>${result}</b>`);
                        }
                        await tellElijah(result);
                    } catch (e: any) {
                        await tellElijah('⚠️ Newsletter: ' + e.message).catch(() => undefined);
                    }
                });
                return NextResponse.json({ success: true });
            }

            if (data.startsWith('approve_post:')) {
                const postId = data.split(':')[1];
                await handleApprovePost(postId, query);
            } else if (data.startsWith('reject_post:')) {
                const postId = data.split(':')[1];
                await handleRejectPost(postId, query);
            } else if (data.startsWith('ban_writer:')) {
                const writerId = data.split(':')[1];
                await handleBanWriter(writerId, query);
            } else if (data === 'cancel_ban') {
                await answerCallbackQuery(query.id, "Action Canceled.");
                const newText = (query.message.text || "Action") + "\n\n❌ <b>STATUS: CANCELED</b>";
                await editMessageText(query.message.chat.id, query.message.message_id, newText);
            }

            return NextResponse.json({ success: true });
        }

        // 2. Handle Text Messages (Commands & AI Assistant)
        if (update.message && update.message.text) {
            const msg = update.message;
            const fromId = msg.from.id;

            // Security: Only Elitech Hub Admin can talk to the bot
            if (String(fromId) !== ADMIN_CHAT_ID) {
                return NextResponse.json({ success: true });
            }

            const text = msg.text.trim();

            // NEWSLETTER: /newsletter writes a draft now; a reply to a draft asks for a change.
            if (text === '/newsletter') {
                after(async () => {
                    try {
                        await tellElijah('✍️ Writing a newsletter draft from the last two weeks of articles…');
                        await createDraft(null);
                    } catch (e: any) {
                        await tellElijah('⚠️ Newsletter: ' + e.message).catch(() => undefined);
                    }
                });
                return NextResponse.json({ success: true });
            }
            if (msg.reply_to_message?.message_id) {
                const replyTo = msg.reply_to_message.message_id;
                after(async () => {
                    try {
                        const handled = await reviseLatest(replyTo, text);
                        if (!handled) await tellElijah('Reply to the latest newsletter draft to change it.');
                    } catch (e: any) {
                        await tellElijah('⚠️ Newsletter: ' + e.message).catch(() => undefined);
                    }
                });
                return NextResponse.json({ success: true });
            }
            
            // COMMAND: /lockdown
            if (text === '/lockdown') {
                await sendChatAction(msg.chat.id, 'typing');
                
                try {
                    // Lockdown Writers
                    await supabaseAdmin.from('writers').update({ active: false }).eq('active', true);
                    
                    // Lockdown Researchers
                    await supabaseAdmin.from('researchers').update({ active: false }).eq('active', true);
                    
                    // Revoke Sub-Admin access
                    await supabaseAdmin.from('users')
                        .update({ has_access: false })
                        .eq('role', 'admin')
                        .neq('email', 'admin@elitechub.com');

                    // Scramble Master Admin Password
                    const newPassword = crypto.randomBytes(8).toString('hex'); // 16 chars
                    const masterHash = await bcrypt.hash(newPassword, 10);
                    
                    // Update password (assumes token_version bump happens automatically via DB trigger or manual)
                    await supabaseAdmin.from('users')
                        .update({ password_hash: masterHash })
                        .eq('email', 'admin@elitechub.com');

                    const lockdownMsg = `🚨 <b>ABSOLUTE LOCKDOWN INITIATED</b> 🚨\n\n` +
                        `• All Writers deactivated.\n` +
                        `• All Researchers deactivated.\n` +
                        `• All Sub-Admin access revoked.\n\n` +
                        `🔒 <b>YOUR MASTER ACCOUNT IS SECURED</b>\n` +
                        `<b>Your New Admin Password:</b>\n<code>${newPassword}</code>\n\n` + 
                        `To restore normal operations, type <code>/unlock</code>`;

                    await sendTelegramPing(lockdownMsg);
                } catch (error: any) {
                    await sendTelegramPing("❌ Failed to initiate lockdown: " + error.message);
                }
                return NextResponse.json({ success: true });
            }
            
            // COMMAND: /unlock
            if (text === '/unlock') {
                await sendChatAction(msg.chat.id, 'typing');
                try {
                    await supabaseAdmin.from('writers').update({ active: true }).eq('active', false);
                    await supabaseAdmin.from('researchers').update({ active: true }).eq('active', false);

                    await sendTelegramPing("✅ <b>LOCKDOWN LIFTED</b>\n\nAll Writers and Researchers have been reactivated.");
                } catch (error: any) {
                    await sendTelegramPing("❌ Failed to lift lockdown: " + error.message);
                }
                return NextResponse.json({ success: true });
            }

            // AI CHATBOT HANDLER (Groq via Vercel AI SDK)
            try {
                await sendChatAction(msg.chat.id, 'typing');
                
                const [facts, nextClass] = await Promise.all([getSiteFacts(), getNextClassLine()]);
                const { text: aiResponse } = await generateText({
                    model: groq('llama-3.3-70b-versatile'), // Using Groq's blazing fast model
                    system: `${SYSTEM_PROMPT}\n\nReference facts about Elitech Hub:\n${nextClass}\n${facts}`,
                    prompt: text,
                });
                
                await sendTelegramPing(aiResponse);
            } catch (e: any) {
                await sendTelegramPing("⚠️ AI Offline or Error: " + e.message);
            }
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('Webhook Error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// --- Handlers for Callback Queries ---

async function handleApprovePost(postId: string, query: any) {
    try {
        const { data: post, error } = await supabaseAdmin
            .from('blog_posts')
            .update({ published: true, published_at: new Date().toISOString() })
            .eq('id', postId)
            .select()
            .single();

        if (error || !post) {
            await answerCallbackQuery(query.id, "Error: Post not found.");
            return;
        }

        await answerCallbackQuery(query.id, "Post Approved successfully!");

        const newText = (query.message.text || "") + "\n\n✅ <b>STATUS: APPROVED & PUBLISHED</b>";
        await editMessageText(query.message.chat.id, query.message.message_id, newText);

    } catch (err) {
        await answerCallbackQuery(query.id, "Failed to approve post.");
    }
}

async function handleRejectPost(postId: string, query: any) {
    try {
        await answerCallbackQuery(query.id, "Post Rejected.");
        const newText = (query.message.text || "") + "\n\n❌ <b>STATUS: REJECTED</b>";
        await editMessageText(query.message.chat.id, query.message.message_id, newText);
    } catch (err) {
        await answerCallbackQuery(query.id, "Failed to reject post.");
    }
}

async function handleBanWriter(writerId: string, query: any) {
    try {
        await supabaseAdmin.from('writers').update({ active: false }).eq('id', writerId);
        await answerCallbackQuery(query.id, "Writer Banned.");
        const newText = (query.message.text || "") + "\n\n🚫 <b>STATUS: WRITER BANNED</b>";
        await editMessageText(query.message.chat.id, query.message.message_id, newText);
    } catch (err) {
        await answerCallbackQuery(query.id, "Failed to ban writer.");
    }
}
