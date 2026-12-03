"use strict";

(function () {
    const root = document.documentElement;
    const params = new URLSearchParams(location.search);
    const read = key => {
        try { return localStorage.getItem(key); } catch { return null; }
    };
    const save = (key, value) => {
        try { localStorage.setItem(key, value); } catch { /* storage is optional */ }
    };
    const requested = params.get("lang");
    let language = ["kk", "ru"].includes(requested) ? requested : read("mpi-practice-language");
    if (language !== "ru") language = "kk";
    const titles = {
        "Оқу бағдарламасы": "Программа курса", "Параллель орындау": "Параллельное выполнение",
        "Хабарлама алмасу": "Обмен сообщениями", "Редукция және дерек түрлері": "Редукция и типы данных",
        "Ұжымдық операциялар": "Коллективные операции", "Виртуалды топологиялар": "Виртуальные топологии",
        "Бастапқы код": "Исходный код", "Оқу платформасы": "Учебная платформа",
        "Параллель бағдарламалау": "Параллельное программирование", "Практикум": "Практикум",
        "Демо кіру": "Демо-вход", "Оқуды бастау": "Начать обучение", "Тест өту": "Пройти тест",
        "Жұмыстар кабинеті": "Кабинет работ", "Нұсқа": "Вариант", "Оқу модулі": "Модули",
        "Интерактивті тапсырма": "Интерактивные задачи", "Бейнематериалдар": "Видеоматериалы",
        "Бейне": "Видео", "Қосымша бейне": "Дополнительное видео", "Оқу модульдері": "Учебные модули",
        "Google Drive-та ашу": "Открыть в Google Drive", "Қосымша бейнені Google Drive-та ашу": "Открыть дополнительное видео в Google Drive",
        "Тапсырмаларды қалай іске қосуға болады?": "Как запускать задачи?", "Барлық модульдер": "Все модули",
        "Алдыңғы модуль": "Предыдущий модуль", "Келесі модуль": "Следующий модуль",
        "Тапсырма шарты": "Условие задачи", "Шешімі": "Решение", "Теория": "Теория",
        "Рангтер бойынша кіріс деректері": "Входные данные по рангам", "Іске қосу": "Выполнить",
        "Мысалды қалпына келтіру": "Восстановить пример", "Бастапқы кодты көру": "Открыть исходный код",
        "Тапсырма іздеу": "Поиск задачи", "Нәтиже кестесі": "Таблица результатов",
        "Терминал": "Терминал", "Кіріс деректері": "Входные данные", "PDF сақтау": "Сохранить PDF",
        "Кездейсоқ мысал": "Случайный пример", "Оқу барысы": "Ход обучения",
        "Негізгі мазмұнға өту": "Перейти к основному содержанию", "Көмекші": "Помощник",
        "MPI көмекшісі": "Помощник MPI", "Жіберу": "Отправить", "Сұрағыңызды жазыңыз": "Введите вопрос",
        "Басты бет": "Главная", "Нәтижені көру": "Посмотреть результат", "Қайта өту": "Пройти заново",
        "Жауаптарды талдау": "Разбор ответов", "MPI тесті": "Тест MPI", "Көшіру": "Копировать",
        "C тіліндегі код": "Код на C", "Тапсырма табылмады.": "Задача не найдена."
    };
    const source = new WeakMap();
    function translate(node) {
        for (const element of node.querySelectorAll("[data-kk][data-ru]")) {
            const next = element.dataset[language];
            if (element.textContent !== next) element.textContent = next;
        }
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
            acceptNode(text) {
                if (text.parentElement?.closest("pre,code,script,style,textarea,[data-kk][data-ru]")) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        while (walker.nextNode()) {
            const text = walker.currentNode;
            const original = source.get(text) || text.data;
            const m = /^(\s*(?:[←→✓]\s*)?)(.*?)(\s*(?:[←→]\s*)?)$/s.exec(original);
            if (m && titles[m[2]]) {
                source.set(text, original);
                const next = language === "ru" ? m[1] + titles[m[2]] + m[3] : original;
                if (text.data !== next) text.data = next;
            }
        }
        for (const field of node.querySelectorAll("input[placeholder]")) {
            const original = field.dataset.originalPlaceholder || field.placeholder;
            field.dataset.originalPlaceholder = original;
            field.placeholder = language === "ru" ? titles[original] || original : original;
        }
    }
    function refresh() {
        root.lang = language;
        translate(document);
    }
    root.lang = language;
    if (read("mpi-practice-theme") === "dark") root.dataset.theme = "dark";
    if (requested === language) save("mpi-practice-language", language);

    document.addEventListener("DOMContentLoaded", () => {
        const navigation = document.querySelector(".course-nav");
        if (navigation) {
            const links = [
                ["practice.html", "Барлық тапсырмалар", "Все задачи"],
                ["theory.html", "MPI анықтамалығы", "Справочник MPI"],
                ["resources.html", "Оқу материалдары", "Учебные материалы"]
            ];
            const last = navigation.querySelector(".nav-code");
            links.forEach(([href, kk, ru]) => {
                const link = document.createElement("a");
                link.href = href;
                link.dataset.kk = kk;
                link.dataset.ru = ru;
                if (location.pathname.endsWith("/" + href)) link.setAttribute("aria-current", "page");
                navigation.insertBefore(link, last);
            });
        }
        const utility = document.createElement("div");
        utility.className = "site-preferences";
        const theme = document.createElement("button");
        const lang = document.createElement("button");
        theme.type = lang.type = "button";
        utility.append(lang, theme);
        const bar = document.querySelector(".topbar-inner");
        if (bar) bar.append(utility);
        else document.querySelector("main")?.prepend(utility);

        function sync() {
            const isDark = root.dataset.theme === "dark";
            theme.textContent = isDark ? "☀" : "☾";
            theme.setAttribute("aria-label", language === "ru" ? "Переключить цветовую тему" : "Түс режимін ауыстыру");
            theme.setAttribute("aria-pressed", String(isDark));
            lang.textContent = language === "ru" ? "ҚАЗ" : "РУС";
            lang.setAttribute("aria-label", language === "ru" ? "Перейти на казахский" : "Орысшаға ауысу");
            refresh();
        }
        lang.addEventListener("click", () => {
            language = language === "ru" ? "kk" : "ru";
            save("mpi-practice-language", language);
            const url = new URL(location.href);
            if (url.protocol !== "file:") {
                url.searchParams.set("lang", language);
                history.replaceState(null, "", url);
            }
            sync();
            document.dispatchEvent(new Event("mpi-preference-change"));
        });
        theme.addEventListener("click", () => {
            const dark = root.dataset.theme !== "dark";
            if (dark) root.dataset.theme = "dark";
            else delete root.dataset.theme;
            save("mpi-practice-theme", dark ? "dark" : "light");
            sync();
            document.dispatchEvent(new Event("mpi-preference-change"));
        });
        sync();
    });
    window.mpiRefreshLanguage = refresh;
})();
