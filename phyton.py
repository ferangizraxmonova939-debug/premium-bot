import asyncio
import json
from aiogram import Bot, Dispatcher, types, F
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo, LabeledPrice, PreCheckoutQuery

# --- KONFIGURATSIYA ---
BOT_TOKEN = "8621448958:AAFKTuPDIRKyXsCuXUTE_YaxoKUnNM8yJIo"
# BotFather'dan Payme yoki Click token oling va pastga qo'ying:
PAYMENT_PROVIDER_TOKEN = "SIZNING_PAYMENT_TOKENINGIZ" 
WEB_APP_URL = "https://premium-bot-salom.netlify.app/"

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

# Foydalanuvchilar bazasi (RAM da)
db = {}

@dp.message(CommandStart())
async def start_cmd(message: types.Message):
    user_id = message.from_user.id
    args = message.text.split()
    
    # Referal tizimi
    inviter_id = None
    if len(args) > 1 and args[1].isdigit():
        inviter_id = int(args[1])
        if inviter_id == user_id:
            inviter_id = None 

    if user_id not in db:
        db[user_id] = {"balance": 0, "invited_by": inviter_id}
        # Taklif qilganga xabar berish
        if inviter_id and inviter_id in db:
            try:
                await bot.send_message(inviter_id, f"🎉 {message.from_user.first_name} sizning havolangiz orqali botga qo'shildi!")
            except:
                pass

    keyboard = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="📱 Do'konni ochish", web_app=WebAppInfo(url=WEB_APP_URL))]
    ])
    
    await message.answer(
        f"Assalomu alaykum, {message.from_user.first_name}! 👋\n"
        "Premium xizmatlar va Stars sotib olish uchun ilovani oching.", 
        reply_markup=keyboard
    )

# WebApp'dan JSON ma'lumot kelganda (To'lovni shakllantirish)
@dp.message(F.web_app_data)
async def web_app_data_handler(message: types.Message):
    try:
        data = json.loads(message.web_app_data.data)
        
        if data.get('action') == 'checkout':
            total_price = int(data.get('total')) * 100 # Tiyinga o'tkazish
            
            prices = [LabeledPrice(label="TMA Store Xaridi", amount=total_price)]
            
            await bot.send_invoice(
                chat_id=message.chat.id,
                title="Savatdagi mahsulotlar",
                description="To'lovdan so'ng xizmatlar avtomatik faollashadi",
                payload="tma_order_123",
                provider_token=PAYMENT_PROVIDER_TOKEN,
                currency="UZS",
                prices=prices,
                start_parameter="tma-store"
            )
    except Exception as e:
        await message.answer(f"Xatolik yuz berdi: {e}")

# To'lovni tasdiqlash
@dp.pre_checkout_query()
async def pre_checkout_handler(pre_checkout_query: PreCheckoutQuery):
    await bot.answer_pre_checkout_query(pre_checkout_query.id, ok=True)

# To'lov o'tgandan so'ng
@dp.message(F.successful_payment)
async def successful_payment_handler(message: types.Message):
    user_id = message.from_user.id
    await message.answer("✅ To'lovingiz muvaffaqiyatli qabul qilindi! Rahmat.")
    
    # Referal egasiga bonus berish (Agar mavjud bo'lsa)
    user_data = db.get(user_id)
    if user_data and user_data.get("invited_by"):
        inviter_id = user_data["invited_by"]
        if inviter_id in db:
            db[inviter_id]["balance"] += 1000
            try:
                await bot.send_message(inviter_id, "🎁 Do'stingiz xarid qildi! Sizga 1000 UZS bonus berildi.")
            except:
                pass

async def main():
    print("Bot ishlayapti...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())