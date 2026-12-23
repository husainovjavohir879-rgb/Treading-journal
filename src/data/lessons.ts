import type { ModuleInfo } from "@/types/lesson";

export const LEARNING_MODULES: ModuleInfo[] = [
  {
    id: "module_1",
    order: 1,
    themeColor: "cyan",
    title: {
      uz: "Treyding Asoslari va Bozor Tuzilishi",
      en: "Trading Basics & Market Structure",
      ru: "Основы трейдинга и структура рынка",
    },
    subtitle: {
      uz: "Bozor ishtirokchilari, spred, buqa va ayiq trendlarini tushuning",
      en: "Understand market participants, spread, bullish & bearish trends",
      ru: "Изучите участников рынка, спред, бычьи и медвежьи тренды",
    },
    lessons: [
      {
        id: "m1_l1",
        moduleId: "module_1",
        order: 1,
        xpReward: 50,
        icon: "Compass",
        title: {
          uz: "Buqa va Ayiq Bozorlari",
          en: "Bull vs Bear Markets",
          ru: "Бычий и медвежий рынки",
        },
        description: {
          uz: "Xaridorlar va sotuvchilar bozor narxini qanday harakatga keltirishini o'rganing.",
          en: "Learn how buyers and sellers drive market price direction.",
          ru: "Узнайте, как покупатели и продавцы двигают цену рынка.",
        },
        questions: [
          {
            id: "m1_l1_q1",
            type: "predict_move",
            patternTag: "Higher Highs & Higher Lows",
            prompt: {
              uz: "Grafikda narx ketma-ket yuqoriroq cho'qqilar (HH) va yuqoriroq tublar (HL) hosil qilmoqda. Keyingi harakat ehtimoli qanday?",
              en: "The chart is printing Higher Highs (HH) and Higher Lows (HL). What is the most likely next move?",
              ru: "На графике формируются более высокие максимумы (HH) и минимумы (HL). Куда вероятнее всего пойдёт цена?",
            },
            candles: [
              { time: "09:00", open: 100, high: 103, low: 99, close: 102 },
              { time: "10:00", open: 102, high: 106, low: 101, close: 105 },
              { time: "11:00", open: 105, high: 106, low: 102.5, close: 103 },
              { time: "12:00", open: 103, high: 109, low: 102.8, close: 108 },
              { time: "13:00", open: 108, high: 109, low: 105.5, close: 106.5 },
              { time: "14:00", open: 106.5, high: 111, low: 106, close: 110.5 },
            ],
            revealCandles: [
              { time: "15:00", open: 110.5, high: 114, low: 110, close: 113.5 },
              { time: "16:00", open: 113.5, high: 116.5, low: 112.5, close: 115.8 },
              { time: "17:00", open: 115.8, high: 118, low: 114.5, close: 117.2 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "up",
            explanation: {
              uz: "Bu klassik o'suvchi trend (Buqa tuzilmasi). Har bir pasayish oldingisidan yuqoriroq nuqtada to'xtayapti, bu esa xaridorlar kuchini ko'rsatadi.",
              en: "This is a classic uptrend (Bullish market structure). Each pullback stops higher than the previous one, proving buyers are in control.",
              ru: "Это классический восходящий тренд (бычья структура). Каждый откат останавливается выше предыдущего, что говорит о силе покупателей.",
            },
          },
          {
            id: "m1_l1_q2",
            type: "pattern_id",
            prompt: {
              uz: "Narxlar pasayishini kutib daromad olish uchun treyder qanday pozitsiya ochadi?",
              en: "Which position does a trader open to profit when prices are falling?",
              ru: "Какую позицию открывает трейдер, чтобы заработать на падении цены?",
            },
            options: [
              {
                id: "a",
                label: { uz: "Long (Sotib olish)", en: "Long (Buy)", ru: "Long (Покупка)" },
              },
              {
                id: "b",
                label: { uz: "Short (Sotish)", en: "Short (Sell)", ru: "Short (Продажа)" },
              },
              {
                id: "c",
                label: { uz: "Spred (Spread)", en: "Spread", ru: "Спред (Spread)" },
              },
            ],
            correctOptionId: "b",
            explanation: {
              uz: "Short (qisqa) pozitsiya aktiv narxi tushganda foyda keltiradi. Treyder yuqori narxda sotib, pastroq narxda qayta sotib oladi.",
              en: "A Short position profits when an asset's price drops. You sell high first and buy back lower.",
              ru: "Позиция Short приносит прибыль при падении цены: вы продаёте дорого и откупаете дешевле.",
            },
          },
        ],
      },
      {
        id: "m1_l2",
        moduleId: "module_1",
        order: 2,
        xpReward: 60,
        icon: "Scale",
        title: {
          uz: "Bid, Ask va Bozor Spredi",
          en: "Bid, Ask & Market Spread",
          ru: "Bid, Ask и рыночный спред",
        },
        description: {
          uz: "Buyurtmalar kitobidagi narxlar farqi va likvidlik qanday ishlashini bilib oling.",
          en: "Discover how order book pricing, spread, and liquidity impact trades.",
          ru: "Узнайте, как работают цены спроса, предложения, спред и ликвидность.",
        },
        questions: [
          {
            id: "m1_l2_q1",
            type: "risk_calc",
            prompt: {
              uz: "EUR/USD juftligida Bid narxi 1.0840, Ask narxi esa 1.0843. Spred necha punkt (pip) ga teng?",
              en: "On EUR/USD, Bid is 1.0840 and Ask is 1.0843. What is the spread in pips?",
              ru: "На паре EUR/USD цена Bid равна 1.0840, а Ask — 1.0843. Чему равен спред в пунктах (пипсах)?",
            },
            options: [
              { id: "a", label: { uz: "1 pip", en: "1 pip", ru: "1 пипс" } },
              { id: "b", label: { uz: "3 pip", en: "3 pips", ru: "3 пипса" } },
              { id: "c", label: { uz: "30 pip", en: "30 pips", ru: "30 пипсов" } },
            ],
            correctOptionId: "b",
            explanation: {
              uz: "Spred = Ask - Bid = 1.0843 - 1.0840 = 0.0003. Valyuta juftliklarida 4-xonali kasr 1 pipni bildiradi, demak spred 3 pipga teng.",
              en: "Spread = Ask - Bid = 1.0843 - 1.0840 = 0.0003. For standard FX pairs, the 4th decimal is 1 pip, so the spread is 3 pips.",
              ru: "Спред = Ask - Bid = 1.0843 - 1.0840 = 0.0003. Для стандартных валютных пар 4-й знак после запятой — это 1 пипс, итого 3 пипса.",
            },
          },
          {
            id: "m1_l2_q2",
            type: "pattern_id",
            prompt: {
              uz: "Bozorda likvidlik juda yuqori bo'lganda spred odatda qanday bo'ladi?",
              en: "When market liquidity is very high, what happens to the spread?",
              ru: "Что обычно происходит со спредом при очень высокой ликвидности рынка?",
            },
            options: [
              {
                id: "a",
                label: {
                  uz: "Tor (kichik) bo'ladi",
                  en: "Tight (narrow)",
                  ru: "Он становится узким (маленьким)",
                },
              },
              {
                id: "b",
                label: {
                  uz: "Keng (katta) bo'ladi",
                  en: "Wide (large)",
                  ru: "Он становится широким (большим)",
                },
              },
              {
                id: "c",
                label: {
                  uz: "Umuman o'zgarmaydi",
                  en: "Never changes",
                  ru: "Никогда не меняется",
                },
              },
            ],
            correctOptionId: "a",
            explanation: {
              uz: "Yuqori likvidlik xaridor va sotuvchilar ko'pligini anglatadi, natijada Bid va Ask narxlari bir-biriga juda yaqinlashadi (tor spred).",
              en: "High liquidity means plenty of active buyers and sellers, compressing the gap between Bid and Ask into a tight spread.",
              ru: "Высокая ликвидность означает множество активных покупателей и продавцов, что сужает разрыв между Bid и Ask.",
            },
          },
        ],
      },
      {
        id: "m1_l3",
        moduleId: "module_1",
        order: 3,
        xpReward: 70,
        icon: "TrendingDown",
        title: {
          uz: "Trend O'zgarishi (BOS)",
          en: "Structure Break (BOS)",
          ru: "Слом структуры (BOS)",
        },
        description: {
          uz: "Tuzilma buzilishi (Break of Structure) orqali trend burilishini aniqlang.",
          en: "Spot trend reversals early by identifying a Break of Structure.",
          ru: "Научитесь определять разворот тренда по слому структуры.",
        },
        questions: [
          {
            id: "m1_l3_q1",
            type: "predict_move",
            patternTag: "Lower High & Structure Break",
            prompt: {
              uz: "O'sishdan so'ng narx oldingi eng past nuqtani (Higher Low) pastga yorib o'tdi. Keyingi ehtimoliy harakat qaysi?",
              en: "After an uptrend, price broke sharply below the previous Higher Low. What is the probable next move?",
              ru: "После роста цена резко пробила предыдущий минимум (Higher Low) вниз. Какое движение вероятнее всего?",
            },
            candles: [
              { time: "10:00", open: 200, high: 205, low: 199, close: 204 },
              { time: "11:00", open: 204, high: 210, low: 203, close: 209 },
              { time: "12:00", open: 209, high: 210, low: 204.5, close: 205.5 },
              { time: "13:00", open: 205.5, high: 208.5, low: 204, close: 206 },
              { time: "14:00", open: 206, high: 207, low: 200, close: 201 },
              { time: "15:00", open: 201, high: 203, low: 199, close: 202.5 },
            ],
            revealCandles: [
              { time: "16:00", open: 202.5, high: 203, low: 196, close: 197 },
              { time: "17:00", open: 197, high: 198, low: 192, close: 193.5 },
              { time: "18:00", open: 193.5, high: 195, low: 189, close: 190.5 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "down",
            explanation: {
              uz: "Oldingi tayanch nuqtasi (204.5) pastga yorilishi buqa tuzilmasini buzdi (BOS). Endi bozor pasayish bosqichiga o'tmoqda.",
              en: "Breaking below the prior swing low (204.5) invalidates the bullish structure (BOS), signaling bearish continuation.",
              ru: "Пробой предыдущего минимума (204.5) ломает бычью структуру (BOS) и сигнализирует о дальнейшем снижении.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "module_2",
    order: 2,
    themeColor: "emerald",
    title: {
      uz: "Yapon Shamchalari va Patternlar",
      en: "Japanese Candlesticks & Patterns",
      ru: "Японские свечи и паттерны",
    },
    subtitle: {
      uz: "Shamchalar anatomiyasi va kuchli burilish shakllarini o'qing",
      en: "Read candlestick anatomy and high-probability reversal patterns",
      ru: "Читайте анатомию свечей и сильные разворотные паттерны",
    },
    lessons: [
      {
        id: "m2_l1",
        moduleId: "module_2",
        order: 1,
        xpReward: 70,
        icon: "BarChart2",
        title: {
          uz: "Shamcha Anatomiyasi",
          en: "Candlestick Anatomy",
          ru: "Анатомия свечи",
        },
        description: {
          uz: "Ochilish, yopilish, soya (wick) va tana nimani anglatishini o'rganing.",
          en: "Master Open, High, Low, Close, body size, and rejection wicks.",
          ru: "Изучите Open, High, Low, Close, тело свечи и тени отклонения.",
        },
        questions: [
          {
            id: "m2_l1_q1",
            type: "pattern_id",
            prompt: {
              uz: "Yashil (Buqa) shamchaning pastki uzun soyasi (wick) nimani anglatadi?",
              en: "What does a long lower wick on a candle indicate?",
              ru: "Что означает длинная нижняя тень (фитиль) у свечи?",
            },
            candles: [
              { time: "01", open: 110, high: 112, low: 107, close: 108 },
              { time: "02", open: 108, high: 109, low: 104, close: 105 },
              { time: "03", open: 105, high: 106, low: 97, close: 104.8 },
            ],
            options: [
              {
                id: "a",
                label: {
                  uz: "Sotuvchilar pastga bosgan, ammo xaridorlar narxni kuchli qaytargan",
                  en: "Sellers pushed down, but buyers strongly rejected lower prices",
                  ru: "Продавцы давили вниз, но покупатели мощно выкупили падение",
                },
              },
              {
                id: "b",
                label: {
                  uz: "Bozor yopiq va savdo bo'lmagan",
                  en: "The market had zero volume",
                  ru: "На рынке не было объёма",
                },
              },
              {
                id: "c",
                label: {
                  uz: "Kuchli pasayish davom etishini kafolatlaydi",
                  en: "Guaranteed further crash",
                  ru: "Гарантирует дальнейший обвал",
                },
              },
            ],
            correctOptionId: "a",
            explanation: {
              uz: "Uzun pastki soya — xaridorlar rad etish (rejection) belgisi. Sotuvchilar narxni 97 gacha tushirgan, lekin xaridorlar uni 104.8 gacha qaytarib chiqqan.",
              en: "A long lower wick shows strong buyer rejection. Sellers drove price down to 97, yet buyers stepped in aggressively to close near 104.8.",
              ru: "Длинная нижняя тень показывает агрессивный выкуп: продавцы опустили цену до 97, но покупатели вернули её к 104.8.",
            },
          },
          {
            id: "m2_l1_q2",
            type: "pattern_id",
            prompt: {
              uz: "Doji shamchasining asosiy belgisi nima?",
              en: "What defines a Doji candlestick?",
              ru: "Что является главным признаком свечи Доджи (Doji)?",
            },
            candles: [
              { time: "01", open: 100, high: 105, low: 99, close: 104 },
              { time: "02", open: 104, high: 109, low: 103, close: 108 },
              { time: "03", open: 108, high: 112, low: 104, close: 108.1 },
            ],
            options: [
              {
                id: "a",
                label: {
                  uz: "Ochilish va yopilish narxlari deyarli teng (juda kichik tana)",
                  en: "Open and Close are almost identical (tiny body)",
                  ru: "Цены открытия и закрытия почти равны (крошечное тело)",
                },
              },
              {
                id: "b",
                label: {
                  uz: "Hech qanday soyasi bo'lmaydi",
                  en: "It has no wicks at all",
                  ru: "У неё вообще нет теней",
                },
              },
              {
                id: "c",
                label: {
                  uz: "Faqat qizil rangda bo'ladi",
                  en: "It is always red",
                  ru: "Она всегда красного цвета",
                },
              },
            ],
            correctOptionId: "a",
            explanation: {
              uz: "Doji bozordagi noaniqlik va muvozanatni bildiradi: xaridorlar ham, sotuvchilar ham ustunlik qila olmagan.",
              en: "A Doji represents market indecision and equilibrium—neither buyers nor sellers gained decisive control.",
              ru: "Доджи отражает нерешительность и баланс сил: ни быки, ни медведи не смогли перехватить инициативу.",
            },
          },
        ],
      },
      {
        id: "m2_l2",
        moduleId: "module_2",
        order: 2,
        xpReward: 80,
        icon: "Hammer",
        title: {
          uz: "Hammer (Bolg'a) va Shooting Star",
          en: "Hammer & Shooting Star",
          ru: "Молот (Hammer) и Падающая звезда",
        },
        description: {
          uz: "Bozor burilish nuqtalarida eng ko'p uchraydigan burilish shamchalarini tanib oling.",
          en: "Spot single-candle reversal signals at major swing highs and lows.",
          ru: "Находите ключевые односвечные разворотные сигналы на экстремумах.",
        },
        questions: [
          {
            id: "m2_l2_q1",
            type: "predict_move",
            patternTag: "Bullish Hammer",
            prompt: {
              uz: "Pasayish trendi tubida uzun pastki soyali klassik 'Hammer' (Bolg'a) shakllandi. Keyingi shamchalar qayerga yo'naladi?",
              en: "At the bottom of a downtrend, a classic Bullish Hammer forms with a long lower wick. What happens next?",
              ru: "В нижней точке падения сформировался классический бычий «Молот» (Hammer) с длинной нижней тенью. Куда пойдёт цена?",
            },
            candles: [
              { time: "09:00", open: 120, high: 121, low: 115, close: 116 },
              { time: "10:00", open: 116, high: 117, low: 111, close: 112 },
              { time: "11:00", open: 112, high: 113, low: 107, close: 108 },
              { time: "12:00", open: 108, high: 109, low: 103, close: 104 },
              { time: "13:00", open: 104, high: 105.5, low: 96, close: 105 },
            ],
            revealCandles: [
              { time: "14:00", open: 105, high: 110, low: 104.5, close: 109.5 },
              { time: "15:00", open: 109.5, high: 114, low: 108.5, close: 113 },
              { time: "16:00", open: 113, high: 117, low: 112, close: 116.2 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "up",
            explanation: {
              uz: "Hammer patterni sotuvchilar kuchi tugab, xaridorlar nazoratni qo'lga olganini ko'rsatadi. Bu kuchli yuqoriga burilish signali!",
              en: "The Hammer signals seller exhaustion and aggressive buying pressure at support, triggering a bullish reversal.",
              ru: "«Молот» указывает на истощение продавцов и активный спрос у поддержки, запуская разворот вверх.",
            },
          },
          {
            id: "m2_l2_q2",
            type: "predict_move",
            patternTag: "Shooting Star",
            prompt: {
              uz: "Uzoq o'sishdan keyin tepada uzun yuqori soyali 'Shooting Star' (Uchar yulduz) paydo bo'ldi. Keyingi harakat qanday?",
              en: "After a rally, a Shooting Star with a long upper rejection wick appears at the top. Predict the next move!",
              ru: "После ралли на вершине появилась «Падающая звезда» с длинной верхней тенью. Каков следующий шаг?",
            },
            candles: [
              { time: "10:00", open: 100, high: 105, low: 99, close: 104 },
              { time: "11:00", open: 104, high: 110, low: 103, close: 109 },
              { time: "12:00", open: 109, high: 115, low: 108, close: 114 },
              { time: "13:00", open: 114, high: 124, low: 113, close: 114.5 },
            ],
            revealCandles: [
              { time: "14:00", open: 114.5, high: 115, low: 109, close: 110 },
              { time: "15:00", open: 110, high: 111, low: 105, close: 106 },
              { time: "16:00", open: 106, high: 107, low: 102, close: 103.5 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "down",
            explanation: {
              uz: "Shooting Star — yuqori narxlarda kuchli sotuv bosimi borligini bildiradi (124 dan 114.5 gacha qaytarilgan). Odatda narx pastga buriladi.",
              en: "A Shooting Star shows heavy supply rejecting higher prices (pushed back from 124 to 114.5), leading to a bearish pullback.",
              ru: "«Падающая звезда» говорит о мощном давлении продавцов сверху (откат от 124 к 114.5), что ведёт к снижению.",
            },
          },
        ],
      },
      {
        id: "m2_l3",
        moduleId: "module_2",
        order: 3,
        xpReward: 90,
        icon: "Flame",
        title: {
          uz: "Engulfing (Yutib yuborish) Patterni",
          en: "Bullish & Bearish Engulfing",
          ru: "Бычье и медвежье поглощение",
        },
        description: {
          uz: "Ikki shamchadan iborat eng ishonchli impuls burilishlarini o'zlashtiring.",
          en: "Master one of the strongest 2-candle momentum reversal patterns.",
          ru: "Освойте один из самых надёжных двухсвечных паттернов смены импульса.",
        },
        questions: [
          {
            id: "m2_l3_q1",
            type: "predict_move",
            patternTag: "Bullish Engulfing",
            prompt: {
              uz: "Kichik qizil shamchadan so'ng katta yashil shamcha uni to'liq yutib yubordi (Bullish Engulfing). Keyingi yo'nalish?",
              en: "A large green candle completely engulfs the prior red candle (Bullish Engulfing). Which way next?",
              ru: "Большая зелёная свеча полностью поглотила предыдущую красную (Бычье поглощение). Куда дальше?",
            },
            candles: [
              { time: "09:00", open: 130, high: 131, low: 124, close: 125 },
              { time: "10:00", open: 125, high: 126, low: 119, close: 120 },
              { time: "11:00", open: 120, high: 121, low: 116, close: 117 },
              { time: "12:00", open: 116.5, high: 125, low: 115.5, close: 124.2 },
            ],
            revealCandles: [
              { time: "13:00", open: 124.2, high: 129, low: 123, close: 128 },
              { time: "14:00", open: 128, high: 133, low: 127, close: 132 },
              { time: "15:00", open: 132, high: 136, low: 130.5, close: 135 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "up",
            explanation: {
              uz: "Bullish Engulfing xaridorlar bozor nazoratini keskin tortib olganini tasdiqlaydi — katta yashil tana oldingi qizil tanani to'liq qoplaydi.",
              en: "Bullish Engulfing proves buyers overwhelmed sellers in a single session, flipping momentum upward.",
              ru: "Бычье поглощение подтверждает резкий перехват инициативы покупателями и смену импульса на восходящий.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "module_3",
    order: 3,
    themeColor: "amber",
    title: {
      uz: "Qo'llab-quvvatlash, Qarshilik va Trendlar",
      en: "Support, Resistance & Trends",
      ru: "Поддержка, сопротивление и тренды",
    },
    subtitle: {
      uz: "Muhim narx zonalari, yorib o'tishlar (Breakout) va Double Bottom",
      en: "Trade key price zones, breakouts, fakeouts, and Double Bottoms",
      ru: "Торгуйте ключевые зоны, пробои (Breakout) и Двойное дно",
    },
    lessons: [
      {
        id: "m3_l1",
        moduleId: "module_3",
        order: 1,
        xpReward: 80,
        icon: "Layers",
        title: {
          uz: "Qo'llab-quvvatlash va Qarshilik Zonalari",
          en: "Support & Resistance Zones",
          ru: "Зоны поддержки и сопротивления",
        },
        description: {
          uz: "Narx qayta-qayta urilib qaytadigan kuchli darajalarni aniqlang.",
          en: "Identify horizontal price floors and ceilings where reactions occur.",
          ru: "Определяйте горизонтальные уровни, от которых цена отскакивает.",
        },
        questions: [
          {
            id: "m3_l1_q1",
            type: "predict_move",
            patternTag: "Resistance Rejection",
            resistanceLevel: 150,
            prompt: {
              uz: "Narx kuchli 150 qarshilik (Resistance) darajasiga yetib, uzun yuqori soya va qizil shamcha qoldirdi. Ehtimoliy harakat?",
              en: "Price reached major 150 Resistance and printed a rejection wick followed by a red candle. What happens next?",
              ru: "Цена достигла сильного сопротивления 150 и показала отбой вниз. Куда вероятнее движение?",
            },
            candles: [
              { time: "08:00", open: 138, high: 142, low: 137, close: 141 },
              { time: "09:00", open: 141, high: 146, low: 140, close: 145 },
              { time: "10:00", open: 145, high: 150.5, low: 144, close: 148.5 },
              { time: "11:00", open: 148.5, high: 150.8, low: 145.5, close: 146 },
            ],
            revealCandles: [
              { time: "12:00", open: 146, high: 147, low: 141, close: 142 },
              { time: "13:00", open: 142, high: 143, low: 138, close: 139 },
              { time: "14:00", open: 139, high: 140, low: 136, close: 137.5 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "down",
            explanation: {
              uz: "150 darajasida sotuv buyurtmalari to'plangan. Qarshilikdan qaytish (rejection) odatda narxni avvalgi tayanch zonasiga qaytaradi.",
              en: "Heavy sell orders sit at the 150 resistance zone. Rejection at resistance usually rotates price back down.",
              ru: "На уровне 150 сосредоточены заявки на продажу. Отскок от сопротивления обычно отправляет цену вниз.",
            },
          },
        ],
      },
      {
        id: "m3_l2",
        moduleId: "module_3",
        order: 2,
        xpReward: 90,
        icon: "Zap",
        title: {
          uz: "Breakout va Retest Strategiyasi",
          en: "Breakout & Retest Strategy",
          ru: "Стратегия пробоя и ретеста",
        },
        description: {
          uz: "Haqiqiy yorib o'tishni (Breakout) soxta yorib o'tishdan (Fakeout) ajratishni o'rganing.",
          en: "Separate real breakouts from bull/bear traps using the Retest.",
          ru: "Отличайте истинный пробой от ложного с помощью ретеста уровня.",
        },
        questions: [
          {
            id: "m3_l2_q1",
            type: "predict_move",
            patternTag: "Breakout & Retest",
            supportLevel: 200,
            prompt: {
              uz: "Narx 200 qarshilikni kuchli yashil shamcha bilan yorib o'tdi va endi 200 darajasini qo'llab-quvvatlash sifatida qayta sinab (Retest) yashil shamcha berdi. Yo'nalish?",
              en: "Price broke above 200 resistance, pulled back to retest 200 as new support, and bounced green. Next move?",
              ru: "Цена пробила сопротивление 200, откатилась на ретест к 200 (теперь поддержка) и отскочила вверх. Куда пойдёт цена?",
            },
            candles: [
              { time: "09:00", open: 194, high: 199, low: 193, close: 198 },
              { time: "10:00", open: 198, high: 207, low: 197.5, close: 206 },
              { time: "11:00", open: 206, high: 207, low: 201, close: 202 },
              { time: "12:00", open: 202, high: 205.5, low: 199.8, close: 205 },
            ],
            revealCandles: [
              { time: "13:00", open: 205, high: 211, low: 204, close: 210 },
              { time: "14:00", open: 210, high: 215, low: 209, close: 214.5 },
              { time: "15:00", open: 214.5, high: 219, low: 213, close: 218 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "up",
            explanation: {
              uz: "Sobiq qarshilik (200) endi qo'llab-quvvatlashga aylandi (S/R Flip). Muvaffaqiyatli retest yuqoriga davom etish uchun eng xavfsiz kirish nuqtasidir.",
              en: "Former resistance (200) flipped into support (S/R Flip). A confirmed bounce on retest is a high-probability Long continuation.",
              ru: "Бывшее сопротивление (200) стало поддержкой (S/R Flip). Успешный ретест — классическая точка входа в Long.",
            },
          },
        ],
      },
      {
        id: "m3_l3",
        moduleId: "module_3",
        order: 3,
        xpReward: 100,
        icon: "Activity",
        title: {
          uz: "Double Bottom (W-Pattern)",
          en: "Double Bottom (W-Pattern)",
          ru: "Двойное дно (W-паттерн)",
        },
        description: {
          uz: "Eng mashhur klassik W-shaklidagi o'sish burilishini grafikda ko'ring.",
          en: "Recognize the classic W-shaped reversal structure and neckline break.",
          ru: "Распознавайте классическую W-образную фигуру разворота.",
        },
        questions: [
          {
            id: "m3_l3_q1",
            type: "predict_move",
            patternTag: "Double Bottom",
            supportLevel: 100,
            resistanceLevel: 112,
            prompt: {
              uz: "Narx 100 darajasida ikkita bir xil tub (Double Bottom) hosil qilib, 112 bo'yin chizig'ini yuqoriga yorib o'tdi. Keyingi harakat?",
              en: "Price formed a Double Bottom at 100 and just broke above the 112 neckline. Where does it go next?",
              ru: "Цена сформировала Двойное дно на уровне 100 и пробила линию шеи 112 вверх. Куда пойдёт цена?",
            },
            candles: [
              { time: "08:00", open: 114, high: 115, low: 100.5, close: 101.5 },
              { time: "09:00", open: 101.5, high: 112, low: 101, close: 111 },
              { time: "10:00", open: 111, high: 112, low: 100, close: 101 },
              { time: "11:00", open: 101, high: 109, low: 100.5, close: 108.5 },
              { time: "12:00", open: 108.5, high: 114.5, low: 108, close: 114 },
            ],
            revealCandles: [
              { time: "13:00", open: 114, high: 118, low: 113, close: 117.5 },
              { time: "14:00", open: 117.5, high: 122, low: 116.5, close: 121 },
              { time: "15:00", open: 121, high: 125, low: 120, close: 124 },
            ],
            options: [
              {
                id: "up",
                label: { uz: "YUQORIGA (Long)", en: "UP (Long)", ru: "ВВЕРХ (Long)" },
              },
              {
                id: "down",
                label: { uz: "PASTGA (Short)", en: "DOWN (Short)", ru: "ВНИЗ (Short)" },
              },
            ],
            correctOptionId: "up",
            explanation: {
              uz: "Double Bottom (W) — sotuvchilar 100 darajasini ikki marta buza olmaganini va 112 dan yuqorida yangi o'sish to'lqini boshlanganini bildiradi.",
              en: "A Double Bottom (W) confirms sellers failed twice at 100, and breaking the 112 neckline triggers an upward measured move.",
              ru: "Двойное дно (W) подтверждает, что уровень 100 удержан дважды, а пробой шеи 112 запускает сильный рост.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "module_4",
    order: 4,
    themeColor: "rose",
    title: {
      uz: "Risk Boshqaruvi va Psixologiya",
      en: "Risk Management & Psychology",
      ru: "Риск-менеджмент и психология",
    },
    subtitle: {
      uz: "Kapitalni himoya qilish, Risk/Reward nisbati va FOMO ustidan g'alaba",
      en: "Protect your capital with position sizing, R:R ratios & discipline",
      ru: "Защитите депозит с помощью расчёта риска, R:R и дисциплины",
    },
    lessons: [
      {
        id: "m4_l1",
        moduleId: "module_4",
        order: 1,
        xpReward: 90,
        icon: "ShieldCheck",
        title: {
          uz: "1-2% Risk Qoidasi",
          en: "The 1-2% Risk Rule",
          ru: "Правило риска 1-2%",
        },
        description: {
          uz: "Bitta muvaffaqiyatsiz savdoda hisobni yo'qotmaslik sirini o'rganing.",
          en: "Never blow up an account: calculate safe dollar risk per trade.",
          ru: "Узнайте, как рассчитать безопасный риск и не потерять депозит.",
        },
        questions: [
          {
            id: "m4_l1_q1",
            type: "risk_calc",
            prompt: {
              uz: "Sizning hisobingiz $10,000. Bitta savdoda maksimal 1.5% risk qilishga qaror qildingiz. Stop-Loss ishlasa necha dollar yo'qotasiz?",
              en: "Your account is $10,000 and you risk max 1.5% per trade. How many dollars can you lose if your Stop-Loss hits?",
              ru: "Ваш депозит $10,000, и вы рискуете максимум 1.5% в сделке. Сколько долларов вы потеряете при срабатывании Stop-Loss?",
            },
            options: [
              { id: "a", label: { uz: "$15", en: "$15", ru: "$15" } },
              { id: "b", label: { uz: "$150", en: "$150", ru: "$150" } },
              { id: "c", label: { uz: "$1,500", en: "$1,500", ru: "$1,500" } },
            ],
            correctOptionId: "b",
            explanation: {
              uz: "$10,000 × 1.5% (0.015) = $150. Agar ketma-ket 10 ta savdo zarar bilan yopilsa ham, kapitalingizning 85% dan ortig'i saqlanib qoladi!",
              en: "$10,000 × 1.5% (0.015) = $150. Even 10 losses in a row leave over 85% of your account intact.",
              ru: "$10,000 × 1.5% (0.015) = $150. Даже 10 убытков подряд сохранят более 85% вашего капитала.",
            },
          },
        ],
      },
      {
        id: "m4_l2",
        moduleId: "module_4",
        order: 2,
        xpReward: 100,
        icon: "Target",
        title: {
          uz: "Risk-to-Reward (R:R) Nisbati",
          en: "Risk-to-Reward (R:R) Ratio",
          ru: "Соотношение Risk/Reward (R:R)",
        },
        description: {
          uz: "Nega 40% g'alaba bilan ham uzoq muddatda foydada bo'lish mumkinligini hisoblang.",
          en: "See how a 1:3 R:R makes you profitable even with a 40% win rate.",
          ru: "Поймите, как R:R 1:3 приносит прибыль даже при 40% успешных сделок.",
        },
        questions: [
          {
            id: "m4_l2_q1",
            type: "risk_calc",
            prompt: {
              uz: "10 ta savdoda siz 1:3 Risk/Reward bilan ishlaysiz ($100 risk, $300 foyda). 4 ta savdo foyda va 6 ta savdo zarar bilan yopildi. Sof natija qanday?",
              en: "Across 10 trades with 1:3 R:R ($100 risk, $300 target), you win 4 and lose 6. What is your net PnL?",
              ru: "За 10 сделок с R:R 1:3 (риск $100, цель $300) вы выиграли 4 и проиграли 6. Какой итоговый результат?",
            },
            options: [
              { id: "a", label: { uz: "-$200 zarar", en: "-$200 loss", ru: "-$200 убыток" } },
              { id: "b", label: { uz: "+$600 foyda", en: "+$600 profit", ru: "+$600 прибыль" } },
              { id: "c", label: { uz: "$0 nol", en: "$0 breakeven", ru: "$0 в ноль" } },
            ],
            correctOptionId: "b",
            explanation: {
              uz: "4 × $300 = +$1,200 foyda; 6 × $100 = -$600 zarar. Sof foyda: +$1,200 - $600 = +$600! Shuning uchun R:R nisbati g'alaba foizidan muhimroq.",
              en: "4 wins × $300 = +$1,200; 6 losses × $100 = -$600. Net PnL = +$600! Asymmetric R:R beats high win-rate alone.",
              ru: "4 прибыли × $300 = +$1,200; 6 убытков × $100 = -$600. Итог: +$600! Грамотный R:R важнее процента побед.",
            },
          },
        ],
      },
      {
        id: "m4_l3",
        moduleId: "module_4",
        order: 3,
        xpReward: 120,
        icon: "Brain",
        title: {
          uz: "Psixologiya: FOMO va Revenge Trading",
          en: "Psychology: FOMO & Revenge Trading",
          ru: "Психология: FOMO и тильт",
        },
        description: {
          uz: "Hissiyotlarni boshqarib, professional treyder kabi intizomli qarorlar qabul qiling.",
          en: "Overcome emotional traps and trade your written plan with discipline.",
          ru: "Победите эмоциональные ловушки и торгуйте строго по плану.",
        },
        questions: [
          {
            id: "m4_l3_q1",
            type: "pattern_id",
            prompt: {
              uz: "Ketma-ket 2 ta Stop-Loss olgandan so'ng darhol katta hajmda kirib zararni qaytarib olishga urinish nima deyiladi?",
              en: "Immediately doubling your position size after 2 Stop-Losses to win money back fast is called:",
              ru: "Как называется попытка немедленно удвоить объём после 2 убытков, чтобы быстро отыграться?",
            },
            options: [
              {
                id: "a",
                label: {
                  uz: "Revenge Trading (Qasos savdosi) — eng xavfli odat",
                  en: "Revenge Trading — a dangerous emotional trap",
                  ru: "Revenge Trading (торговля из мести / тильт)",
                },
              },
              {
                id: "b",
                label: {
                  uz: "Kompaunding strategiyasi",
                  en: "Compounding strategy",
                  ru: "Стратегия сложного процента",
                },
              },
              {
                id: "c",
                label: {
                  uz: "Arbitraj",
                  en: "Arbitrage",
                  ru: "Арбитраж",
                },
              },
            ],
            correctOptionId: "a",
            explanation: {
              uz: "Revenge trading hisobni yo'qotishning eng tez yo'li. Stop-Loss olgandan so'ng tanaffus qiling, jurnalni tekshiring va faqat reja bo'yicha savdo qiling.",
              en: "Revenge trading destroys discipline and accounts. After consecutive losses, step away, review your plan, and wait for an A+ setup.",
              ru: "Торговля из мести быстрее всего уничтожает депозит. После серии убытков сделайте паузу и дождитесь чёткого сетапа по плану.",
            },
          },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = LEARNING_MODULES.flatMap((m) => m.lessons);
