 let tg = window.Telegram.WebApp;
        let state = {
            stars: 0,
            freeSpins: 0,
            cart: [],
            activeFriends: 0,
            friendsList: [], // Boshida bo'sh
            history: [],     // Tranzaksiyalar tarixi
            regClaimed: false,
            dailyClaimed: false,
            subClaimed: false,
            hasDiscount: false,
            missions: { m5: false, m10: false },
            isDarkMode: true
        };

        const prizes = [
          { t: "AFSUS", c: "#475569", r: 0, type: "none" },

          { t: "15✨", c: "#3b82f6", r: 15, type: "stars" },
          { t: "AFSUS", c: "#475569", r: 0, type: "none" },
          { t: "10% OFF", c: "#f59e0b", r: 10, type: "discount" },
          { t: "10✨", c: "#10b981", r: 10, type: "stars" },
          { t: "AFSUS", c: "#475569", r: 0, type: "none" },
          { t: "5✨", c: "#60a5fa", r: 5, type: "stars" },
          { t: "1✨", c: "#94a3b8", r: 1, type: "stars" },
        ];

        function init() {
            tg.expand();
            const user = tg.initDataUnsafe.user || { first_name: 'Foydalanuvchi', id: '12345678' };
            document.getElementById('u-name').innerText = user.first_name;
            document.getElementById('p-name').innerText = `🇺🇿 | ${user.first_name.toUpperCase()} | 🇺🇿`;
            document.getElementById('user-avatar').innerText = user.first_name[0];
            document.getElementById('profile-avatar').innerText = user.first_name[0];
            
            const fullLink = "https://t.me/tma_store_bot?start=" + user.id;
            document.getElementById('ref-link-hidden').innerText = fullLink;
            document.getElementById('ref-link-display').innerText = fullLink;

            drawWheel();
            updateUI();
            renderFriends();
            renderHistory();
        }

        function toggleTheme() {
            state.isDarkMode = !state.isDarkMode;
            document.body.classList.toggle('light-mode', !state.isDarkMode);
            document.getElementById('theme-dot').innerText = state.isDarkMode ? "🌙" : "☀️";
            tg.HapticFeedback.impactOccurred('medium');
        }

        function addToHistory(title, amount, type = 'plus') {
            state.history.unshift({
                id: Date.now(),
                title,
                amount,
                type,
                date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            renderHistory();
        }

        function updateUI() {
            let starsText = `✨ ${state.stars} Yulduzlar`;
            if(state.freeSpins > 0) starsText += ` (${state.freeSpins} 🆓)`;
            document.getElementById('u-stars').innerText = starsText;
            document.getElementById('p-stars').innerText = state.stars;
            
            const badge = document.getElementById('cart-count');
            if(state.cart.length > 0) { 
                badge.innerText = state.cart.length; 
                badge.classList.remove('hidden'); 
            } else badge.classList.add('hidden');

            const discountEl = document.getElementById('discount-status');
            if(state.hasDiscount) discountEl.classList.remove('hidden');
            else discountEl.classList.add('hidden');

            updateMissions();
            renderCart();
        }

        function updateMissions() {
            const m5Fill = Math.min(100, (state.activeFriends / 5) * 100);
            const m5Bar = document.getElementById('m5-fill');
            if(m5Bar) m5Bar.style.width = m5Fill + "%";
            const m5Text = document.getElementById('m5-text');
            if(m5Text) m5Text.innerText = `Faol do'stlar: ${state.activeFriends} / 5`;
            
            const m5Btn = document.getElementById('m5-btn');
            if(state.activeFriends >= 5 && !state.missions.m5) {
                m5Btn.classList.remove('hidden');
            }
        }

        function showTab(id) {
            document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
            document.getElementById('tab-' + id).classList.remove('hidden');
            
            // Navigatsiya animatsiyasi
            document.querySelectorAll('.nav-btn').forEach(b => {
                b.classList.add('opacity-40');
                b.classList.remove('nav-active');
            });
            
            // Tugmani topish va aktivlashtirish
            const buttons = document.querySelectorAll('.nav-btn');
            buttons.forEach(btn => {
                const text = btn.innerText.toLowerCase();
                if(text.includes(id.toLowerCase()) || (id === 'premium' && text.includes('PREMIUM'))) {
                    btn.classList.remove('opacity-40');
                    btn.classList.add('nav-active');
                }
            });
            
            tg.HapticFeedback.impactOccurred('light');
        }

        function showProfileSubTab(id) {
            document.getElementById('sub-content-friends').classList.toggle('hidden', id !== 'friends');
            document.getElementById('sub-content-history').classList.toggle('hidden', id !== 'history');
            document.getElementById('sub-tab-friends').classList.toggle('tab-btn-active', id === 'friends');
            document.getElementById('sub-tab-friends').classList.toggle('opacity-40', id !== 'friends');
            document.getElementById('sub-tab-history').classList.toggle('tab-btn-active', id === 'history');
            document.getElementById('sub-tab-history').classList.toggle('opacity-40', id !== 'history');
        }

        function renderFriends() {
            const container = document.getElementById('friends-list-container');
            if(state.friendsList.length === 0) {
                container.innerHTML = `
                    <div class="card flex flex-col items-center justify-center py-12 opacity-30">
                        <span class="text-4xl mb-2">👥</span>
                        <p class="text-[10px] font-bold uppercase">Hozircha do'stlar yo'q</p>
                    </div>`;
                return;
            }
            container.innerHTML = state.friendsList.map(f => `
                <div class="card flex justify-between items-center py-3">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] font-bold text-blue-400">
                            ${f.name[0]}
                        </div>
                        <span class="text-xs font-bold">${f.name}</span>
                    </div>
                    <div>
                        ${f.hasPaid ? 
                            '<span class="text-[9px] font-black text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">✅ O\'TDI</span>' : 
                            '<span class="text-[9px] font-black text-gray-400 bg-gray-500/10 px-2 py-1 rounded-lg">KUTILMOQDA</span>'}
                    </div>
                </div>
            `).join('');
        }

        function renderHistory() {
            const container = document.getElementById('history-list-container');
            if(state.history.length === 0) {
                container.innerHTML = `
                    <div class="card flex flex-col items-center justify-center py-12 opacity-30">
                        <span class="text-4xl mb-2">📜</span>
                        <p class="text-[10px] font-bold uppercase">Tarix bo'sh</p>
                    </div>`;
                return;
            }
            container.innerHTML = state.history.map(h => `
                <div class="card flex justify-between items-center py-3 history-item">
                    <div>
                        <p class="text-xs font-bold">${h.title}</p>
                        <p class="text-[9px] opacity-50">${h.date}</p>
                    </div>
                    <div class="text-sm font-black ${h.type === 'plus' ? 'text-green-500' : 'text-red-500'}">
                        ${h.type === 'plus' ? '+' : '-'}${h.amount}
                    </div>
                </div>
            `).join('');
        }

        function showInviteLink() {
            const box = document.getElementById('invite-link-box');
            box.classList.toggle('hidden');
            tg.HapticFeedback.impactOccurred('medium');
        }

        function copyRef() {
            const linkText = document.getElementById('ref-link-hidden').innerText;
            const el = document.createElement('textarea');
            el.value = linkText;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            tg.showPopup({ message: "Referal havola nusxalandi! 📎" });
            tg.HapticFeedback.notificationOccurred('success');
        }

        function add(name, price, icon) {
            state.cart.push({ id: Date.now(), name, price, icon });
            updateUI();
            tg.HapticFeedback.impactOccurred('light');
        }

        function remove(id) {
            state.cart = state.cart.filter(i => i.id !== id);
            updateUI();
        }

        function renderCart() {
            const list = document.getElementById('cart-list');
            const totalBox = document.getElementById('cart-total');
            if(state.cart.length === 0) {
                list.innerHTML = '<div class="py-20 text-center opacity-30 font-bold uppercase text-xs">Savatcha bo\'sh</div>';
                totalBox.classList.add('hidden');
                return;
            }
            totalBox.classList.remove('hidden');
            list.innerHTML = state.cart.map(i => `
                <div class="card flex justify-between items-center py-3">
                    <span class="text-sm">${i.icon} ${i.name}</span>
                    <button onclick="remove(${i.id})" class="text-red-500 font-black px-2">✕</button>
                </div>
            `).join('');
            
            let total = state.cart.reduce((a,b) => a + b.price, 0);
            document.getElementById('total-price').innerText = (state.hasDiscount ? total * 0.9 : total).toLocaleString() + " UZS";
        }

        function openPaymentModal() {
            document.getElementById('payment-modal').style.display = 'flex';
        }

        function closeModal() {
            document.getElementById('payment-modal').style.display = 'none';
        }

        function confirmPayment() {
            const btn = document.getElementById('pay-confirm-btn');
            btn.disabled = true;
            const text = document.getElementById('pay-btn-text');
            text.innerHTML = '<span class="loader"></span>';
            
            setTimeout(() => {
                // Xaridni tarixga qo'shish
                state.cart.forEach(item => {
                    addToHistory(item.name, item.price.toLocaleString() + " UZS", 'minus');
                });

                // Do'st qo'shish (demo uchun)
                const names = ["Doston_Uz", "Murod_99", "Jasur_Real", "Bekzod"];
                const randName = names[Math.floor(Math.random()*names.length)];
                state.friendsList.unshift({ id: Date.now(), name: randName, hasPaid: true });
                state.activeFriends += 1;
                
                state.cart = [];
                updateUI();
                renderFriends();
                closeModal();
                tg.showPopup({ title: "Muvaffaqiyatli!", message: "Xarid amalga oshirildi!" });
                btn.disabled = false;
                text.innerText = "TASDIQLASH";
            }, 2000);
        }

        function claimSub() {
            if(state.subClaimed) return;
            tg.openLink('https://t.me/silksong_uzb');
            setTimeout(() => {
                state.stars += 15; state.subClaimed = true;
                addToHistory("Kanalga a'zo bo'lgani uchun", "15✨", 'plus');
                const btn = document.getElementById('sub-btn');
                btn.innerText = "OLINDI"; btn.disabled = true; btn.classList.add('opacity-40');
                updateUI();
            }, 2000);
        }

        function claimReg() {
            if(state.regClaimed) return;
            state.stars += 15; state.regClaimed = true;
            addToHistory("Ro'yxatdan o'tgani uchun", "15✨", 'plus');
            const btn = document.getElementById('reg-btn');
            btn.innerText = "OLINDI"; btn.disabled = true; btn.classList.add('opacity-40');
            updateUI();
        }

        function claimDaily() {
            if(state.dailyClaimed) return;
            state.stars += 1; state.dailyClaimed = true;
            addToHistory("Kunlik bonus", "1✨", 'plus');
            const btn = document.getElementById('daily-btn');
            btn.innerText = "ERTAGA"; btn.disabled = true; btn.classList.add('opacity-40');
            updateUI();
        }

        function claimMission(count, reward) {
            state.stars += reward;
            if(count === 5) state.missions.m5 = true;
            addToHistory(`${count} Faol do'st bonusi`, `${reward}✨`, 'plus');
            document.getElementById(`m${count}-reward`).innerText = "OLINDI";
            document.getElementById(`m${count}-btn`).classList.add('hidden');
            updateUI();
        }

        const canvas = document.getElementById('wheelCanvas');
        const ctx = canvas.getContext('2d');
        let currentRotation = 0;
        let isSpinning = false;

        function drawWheel() {
            const size = canvas.width; const center = size / 2;
            const slice = (Math.PI * 2) / prizes.length;
            prizes.forEach((p, i) => {
                const angle = i * slice;
                ctx.beginPath(); ctx.fillStyle = p.c; ctx.moveTo(center, center);
                ctx.arc(center, center, center-15, angle, angle + slice); ctx.fill();
                ctx.save(); ctx.translate(center, center); ctx.rotate(angle + slice/2);
                ctx.fillStyle = "#fff"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "right";
                ctx.fillText(p.t, center - 40, 10); ctx.restore();
            });
        }

        function spinWheel() {
            if(isSpinning) return;
            let isFreeSpin = state.freeSpins > 0;
            if(!isFreeSpin && state.stars < 15) return;
            isSpinning = true;
            if(isFreeSpin) {
                state.freeSpins--;
            } else {
                state.stars -= 15; 
                addToHistory("Spin uchun to'lov", "15✨", 'minus');
            }
            updateUI();
            const rand = Math.floor(Math.random() * prizes.length);
            const sliceSize = 360 / prizes.length;
            const deg = (360 * 5) + (270 - (rand * sliceSize + sliceSize/2)) - (currentRotation % 360);
            currentRotation += deg;
            canvas.style.transition = "transform 5s cubic-bezier(0.1, 0, 0, 1)";
            canvas.style.transform = `rotate(${currentRotation}deg)`;
            document.getElementById('wheel-result').innerText = "AYLANMOQDA...";
            setTimeout(() => {
                isSpinning = false;
                const win = prizes[rand];
                if(win.type === 'stars') { 
                    state.stars += win.r; 
                    addToHistory(`Omad g'ildiragi yutug'i`, `${win.r}✨`, 'plus');
                    document.getElementById('wheel-result').innerText = `YUTUQ: ${win.t}`; 
                }
                else if(win.type === 'spin') { 
                    state.freeSpins += win.r;
                    addToHistory(`Omad g'ildiragi yutug'i`, `${win.r} SPIN`, 'plus');
                    document.getElementById('wheel-result').innerText = `YUTUQ: ${win.r} SPIN!`; 
                }
                else if(win.type === 'discount') {
                    state.hasDiscount = true;
                    addToHistory(`Omad g'ildiragi yutug'i`, `10% CHEGIRMA`, 'plus');
                    document.getElementById('wheel-result').innerText = "YUTUQ: 10% CHEGIRMA!";
                    renderCart();
                }
                else document.getElementById('wheel-result').innerText = "OMADSIZLIK!";
                updateUI();
            }, 5000);
        }

        window.onload = init;