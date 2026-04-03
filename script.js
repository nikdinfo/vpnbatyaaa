document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. Reading Progress Bar --- */
    const progressBar = document.querySelector('.reading-progress');
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if(progressBar) progressBar.style.width = scrolled + '%';
    });

    /* --- 2. Scroll Reveal Animations (Intersection Observer) --- */
    const revealElements = document.querySelectorAll('.reveal');
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            
            // Special case for stepper lines
            if(entry.target.classList.contains('step-line')) {
                entry.target.classList.add('is-visible');
            }

            observer.unobserve(entry.target);
        });
    }, revealOptions);

    revealElements.forEach(el => revealOnScroll.observe(el));

    /* --- 3. Counters Animation --- */
    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString('ru-RU');
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    };

    const countersSection = document.querySelector('.counters');
    if(countersSection) {
        let countersStarted = false;
        const counterObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !countersStarted) {
                countersStarted = true;
                animateValue(document.getElementById('counter-users'), 0, 150000, 2000);
                animateValue(document.getElementById('counter-servers'), 0, 50, 1500);
                
                // Для 99.9% отдельная логика дробного числа
                const uptimeObj = document.getElementById('counter-uptime');
                let startTimestamp = null;
                const uptimeStep = (timestamp) => {
                    if (!startTimestamp) startTimestamp = timestamp;
                    const progress = Math.min((timestamp - startTimestamp) / 1500, 1);
                    uptimeObj.innerHTML = (progress * (99.9 - 0) + 0).toFixed(1);
                    if (progress < 1) window.requestAnimationFrame(uptimeStep);
                };
                window.requestAnimationFrame(uptimeStep);
            }
        });
        counterObserver.observe(countersSection);
    }

    /* --- 4. "Батя говорит" (Quotes Typewriter) --- */
    const quotes = [
        "Хороший VPN — как хороший батя: всегда на связи и никогда не сдаёт.",
        "Не нужен VPN, который отключается в самый важный момент. Батя так не делает.",
        "Сын, я настроил VPN за 2 минуты. Ты тоже справишься.",
        "Зачем платить за ненадёжное? Батя VPN — один раз и навсегда.",
        "Безопасность — это не опция. Это базовое уважение к себе.",
        "Батя не следит за тобой. В отличие от некоторых сервисов."
    ];
    let quoteIndex = 0;
    const typeWriterEl = document.getElementById('typewriter-text');
    let isDeleting = false;
    let txt = '';
    let typingSpeed = 100;

    function type() {
        if(!typeWriterEl) return;
        const currentQuote = quotes[quoteIndex];

        if (isDeleting) {
            txt = currentQuote.substring(0, txt.length - 1);
            typingSpeed = 30; // Faster delete
        } else {
            txt = currentQuote.substring(0, txt.length + 1);
            typingSpeed = 50; // Typing speed
        }

        typeWriterEl.innerHTML = txt;

        let delay = typingSpeed;

        if (!isDeleting && txt === currentQuote) {
            delay = 4000; // Пауза перед удалением 4 секунды
            isDeleting = true;
        } else if (isDeleting && txt === '') {
            isDeleting = false;
            quoteIndex = (quoteIndex + 1) % quotes.length;
            delay = 500; // Пауза перед новой фразой
        }

        setTimeout(type, delay);
    }
    setTimeout(type, 1000); // Start after 1s


    /* --- 5. Калькулятор экономии --- */
    const calcTabs = document.querySelectorAll('.calc-tab');
    const valPlan = document.getElementById('val-plan');
    const valSaving = document.getElementById('val-saving');
    const barPlan = document.getElementById('bar-plan');
    const barMonthly = document.getElementById('bar-monthly');
    const quoteText = document.getElementById('calc-quote-text');

    const monthlyPrice = 349;
    
    // Setup base monthly bar
    if(barMonthly) barMonthly.style.width = '100%';

    const plans = {
        '1': { price: monthlyPrice, comment: "Меньше знаешь — хуже спишь. Возьми налин подольше, сэкономишь." },
        '3': { price: 260 * 3, comment: "Уже умнее. 25% экономии на дороге не валяются." },
        '6': { price: 215 * 6, comment: "Крепкий выбор. Батя одобряет." },
        '12': { price: 2100, comment: "Вот это по-умному, сынок. Год без забот и 50% в кармане." }
    };

    function updateCalc(months) {
        if(!valPlan) return;
        const baseCost = monthlyPrice * parseInt(months);
        const planCost = plans[months].price;
        const diff = baseCost - planCost;
        
        // Update DOM
        /* animate numbers a bit */
        valPlan.textContent = planCost.toLocaleString('ru-RU') + ' ₽';
        valSaving.textContent = diff > 0 ? diff.toLocaleString('ru-RU') + ' ₽' : '0 ₽';
        quoteText.textContent = `«${plans[months].comment}»`;

        // Update bar widths
        if(barMonthly) barMonthly.style.width = '100%';
        if(barPlan) {
            const pct = (planCost / baseCost) * 100;
            barPlan.style.width = pct + '%';
        }
    }

    calcTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            calcTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            const months = e.target.getAttribute('data-months');
            updateCalc(months);
        });
    });
    // Init calc
    if(calcTabs.length > 0) updateCalc('12');


    /* --- 6. "Батя-тест" --- */
    const testBox = document.getElementById('batya-test');
    if(testBox) {
        const steps = testBox.querySelectorAll('.test-step');
        const progressBarTest = document.getElementById('test-progress');
        const resultBox = document.getElementById('test-result-box');
        const threatBar = document.getElementById('threat-bar');
        const threatPct = document.getElementById('threat-pct');
        const finalQuote = document.getElementById('test-final-quote');
        
        let currentStep = 1;
        let score = 0;
        
        const testBtns = testBox.querySelectorAll('.test-btn');
        testBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                score += parseInt(this.getAttribute('data-score'));
                
                // Hide current
                testBox.querySelector(`.test-step[data-step="${currentStep}"]`).classList.remove('active');
                
                currentStep++;
                
                // Update progress
                progressBarTest.style.width = ((currentStep - 1) / 3 * 100) + '%';
                
                if (currentStep <= 3) {
                    // Show next
                    testBox.querySelector(`.test-step[data-step="${currentStep}"]`).classList.add('active');
                } else {
                    // Show result
                    showTestResult(score);
                }
            });
        });

        function showTestResult(finalScore) {
            resultBox.style.display = 'block';
            let protection = 0;
            let msg = '';
            
            // Score from 0 (worst) to 6 (best)
            if(finalScore <= 1) {
                protection = 20;
                msg = "Сынок, ты в зоне риска. Публичный Wi-Fi без VPN — это как оставить ключи в замке. Батя рекомендует подключиться прямо сейчас.";
            } else if (finalScore <= 3) {
                protection = 50;
                msg = "Ну, могло быть и хуже. Но интернет-провайдер всё равно видит, куда ты ходишь. Врубай Батя VPN и спи спокойно.";
            } else if (finalScore <= 5) {
                protection = 75;
                msg = "Неплохо соображаешь, но блокировки всё равно достанут. Нажимай кнопку и закрывай вопрос раз и навсегда.";
            } else {
                protection = 90;
                msg = "Ты осторожный, как Батя! Но без шифрования военного уровня идеала не достичь. Сделай 100% за пару кликов.";
            }

            finalQuote.textContent = `«${msg}»`;
            
            setTimeout(() => {
                threatBar.style.width = protection + '%';
                const countUp = setInterval(() => {
                    let currentVal = parseInt(threatPct.textContent);
                    if(isNaN(currentVal)) currentVal = 0;
                    if(currentVal < protection) {
                        threatPct.textContent = (currentVal + 1) + '%';
                    } else {
                        clearInterval(countUp);
                    }
                }, 20);
            }, 100);
        }
    }

});
