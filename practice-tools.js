"use strict";

const mpiText = (kk, ru) => document.documentElement.lang === "ru" ? ru : kk;
const mpiLabel = (node, kk, ru) => {
    node.dataset.kk = kk;
    node.dataset.ru = ru;
    node.textContent = mpiText(kk, ru);
    return node;
};

function processCounts(id) {
    if (id === 89 || id === 97) return [8, 12];
    if (id === 100) return [7, 10, 13];
    const min = [9, 13, 15, 26, 58, 63, 65, 70, 72, 83].includes(id) ? 2 : id === 86 ? 4 : 1;
    const max = id === 13 ? 10 : 128;
    const stride = id === 86 ? 2 : 1;
    return Array.from({ length: Math.floor((max - min) / stride) + 1 }, (_, offset) => min + offset * stride);
}

function exampleForProcesses(id, k) {
    const integers = count => Array.from({ length: count }, () => "1");
    const rows = Array.from({ length: k }, () => []);
    const all = make => rows.forEach((_, rank) => { rows[rank] = make(rank); });
    const workers = make => all(rank => rank ? make(rank) : []);
    switch (id) {
        case 3: case 25: case 32: case 89: case 97: case 100:
            all(() => integers(1)); break;
        case 5: all(() => ["3", ...integers(3)]); break;
        case 9: workers(() => integers(4)); break;
        case 13: {
            const n = Math.min(9, Math.max(3, k - 1));
            rows[0] = [n, ...integers(n)]; break;
        }
        case 15: rows[randomInteger(1, k - 1)] = ["3", ...integers(3)];
            workers(rank => rows[rank].length ? rows[rank] : ["0"]); break;
        case 20: all(() => integers(2)); break;
        case 21: case 26: {
            const first = id === 21 ? 0 : 1;
            const ranks = Array.from({ length: k - first }, (_, index) => index + first);
            for (let last = ranks.length - 1; last > 0; last--) {
                const position = randomInteger(0, last);
                [ranks[position], ranks[last]] = [ranks[last], ranks[position]];
            }
            all(rank => rank >= first ? ["1", ranks[rank - first]] : []);
            break;
        }
        case 28: rows[0] = Array.from({ length: k - 1 }, () => [randomInteger(0, 1), "1"]).flat(); break;
        case 33: all(() => integers(5)); break;
        case 39: rows[0] = integers(k + 2); break;
        case 41: all(() => integers(4)); break;
        case 44: all(() => integers(3 * k)); break;
        case 46: all(() => integers(k + 1)); break;
        case 49: case 51: case 57: all(() => integers(k + 5)); break;
        case 54: all(() => integers(2 * k)); break;
        case 58: rows[0] = integers(3 * (k - 1)); break;
        case 63: workers(() => integers(3)); break;
        case 65: workers(rank => integers(3 * rank)); break;
        case 66: rows[0] = integers(2 * k); break;
        case 70: workers(rank => integers(1 + rank)); break;
        case 72: all(rank => rank % 2 ? integers(2) : []); break;
        case 74: all(rank => rank % 2 ? [] : integers(3)); break;
        case 77: case 79: case 81: {
            const selected = randomInteger(0, k - 1);
            all(rank => rank === selected || randomInteger(0, 1) ? ["1", "1"] : ["0"]);
            break;
        }
        case 83: {
            const divisors = Array.from({ length: k - 1 }, (_, index) => index + 2).filter(n => k % n === 0);
            rows[0] = [divisors[randomInteger(0, divisors.length - 1)]];
            break;
        }
        case 86: rows[0] = integers(1); rows[1] = integers(1); break;
        case 94: {
            const height = Math.min(2, k);
            const width = Math.min(4, Math.floor(k / height));
            all(rank => rank < height * width ? ["0", "0"] : []);
            rows[0].unshift(height, width);
            break;
        }
        default: throw new Error("Тапсырма табылмады.");
    }
    return solveTask(id, rows.map(row => row.join(" ") || "—").join("\n"), true);
}

function lineCount(source) {
    return source.trim().split(/\r?\n/).length;
}

function processGeometry(id, source) {
    const k = lineCount(source);
    const [a, b] = source.trim().split(/\s+/).map(Number);
    const root = [9, 13, 15, 26, 28, 32, 33, 39, 49, 58, 63, 65, 66, 70, 74];
    if (id === 83 || id === 86 || id === 94 || id === 89 || id === 97) {
        const columns = id === 83 ? k / a : id === 86 ? 2 : id === 94 ? b : k / 4;
        const count = id === 94 ? a * b : k;
        const edges = [];
        for (let rank = 0; rank < count; rank++) {
            if (rank % columns) edges.push([rank - 1, rank]);
            if (rank >= columns && [83, 86, 94].includes(id)) edges.push([rank - columns, rank]);
            if (id === 94 && columns > 2 && rank % columns === columns - 1) edges.push([rank - columns + 1, rank]);
            if (id === 97 && columns > 2 && rank % columns === columns - 1) edges.push([rank - columns + 1, rank]);
        }
        return { columns, count, edges };
    }
    if (id === 100) {
        const edges = [];
        for (let rank = 1; rank < k; rank += 3) {
            edges.push([rank, rank + 1], [rank + 1, rank + 2], [rank + 2, rank], [0, rank + 2]);
        }
        return { count: k, edges };
    }
    const edges = [];
    if (root.includes(id)) {
        for (let rank = 1; rank < k; rank++) edges.push([0, rank]);
    } else if (id === 20) {
        for (let rank = 0; rank < k; rank++) edges.push([rank, (rank + 1) % k]);
    } else if (id === 21) {
        source.trim().split(/\r?\n/).forEach((row, from) => edges.push([from, Number(row.trim().split(/\s+/)[1])]));
    } else if (id === 25) {
        for (let rank = 0; rank < Math.floor(k / 2); rank++) edges.push([rank, k - rank - 1]);
    }
    return { count: k, edges };
}

function drawProcessMap(canvas, geometry, active) {
    const { count, columns, edges } = geometry;
    canvas.width = 640;
    canvas.height = 340;
    const ctx = canvas.getContext("2d");
    const colors = getComputedStyle(document.documentElement);
    const ink = colors.getPropertyValue("--ink").trim();
    const paper = colors.getPropertyValue("--paper").trim();
    const accent = colors.getPropertyValue("--accent").trim();
    const ring = !columns && count <= 18;
    const cols = columns || Math.ceil(Math.sqrt(count * 1.8));
    const rowCount = Math.ceil(count / cols);
    const points = Array.from({ length: count }, (_, i) => {
        if (ring) {
            const angle = 2 * Math.PI * i / count - Math.PI / 2;
            return [320 + Math.cos(angle) * 245, 170 + Math.sin(angle) * 125];
        }
        return [40 + 560 * (i % cols) / Math.max(1, cols - 1), 28 + 284 * Math.floor(i / cols) / Math.max(1, rowCount - 1)];
    });
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 640, 340);
    ctx.strokeStyle = colors.getPropertyValue("--muted").trim();
    ctx.lineWidth = 1.25;
    edges.forEach(([from, to]) => {
        if (!points[from] || !points[to] || from === to) return;
        ctx.beginPath(); ctx.moveTo(...points[from]); ctx.lineTo(...points[to]); ctx.stroke();
    });
    const radius = ring ? 17 : Math.min(18, 260 / cols, 127 / rowCount);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.min(14, radius * 1.05)}px system-ui`;
    points.forEach(([x, y], rank) => {
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = active.includes(rank) ? accent : paper;
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = active.includes(rank) ? (document.documentElement.dataset.theme === "dark" ? "#0e2134" : "#fff") : ink;
        ctx.fillText(rank, x, y);
    });
}

function setupTrace(form, task) {
    const trace = practiceElement("details", undefined, "mpi-trace");
    const summary = mpiLabel(practiceElement("summary"), "Есептеу қадамдары", "Шаги вычисления");
    const canvas = practiceElement("canvas", undefined, "mpi-diagram");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", mpiText("MPI процестерінің сызбасы", "Схема процессов MPI"));
    const description = practiceElement("p");
    description.setAttribute("aria-live", "polite");
    const listing = practiceElement("pre");
    const controls = practiceElement("div", undefined, "actions");
    const prev = mpiLabel(practiceElement("button"), "Артқа", "Назад");
    const next = mpiLabel(practiceElement("button"), "Алға", "Далее");
    const play = mpiLabel(practiceElement("button"), "Ойнату", "Воспроизвести");
    for (const button of [prev, play, next]) button.type = "button";
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    play.hidden = motion.matches;
    controls.append(prev, play, next);
    trace.append(summary, canvas, description, listing, controls);
    form.append(trace);
    let result;
    let step = 0;
    let timer;
    function stop() {
        clearInterval(timer);
        timer = undefined;
        mpiLabel(play, "Ойнату", "Воспроизвести");
    }
    function draw() {
        if (!result || !trace.open) return;
        const group = result.rows.filter(row => row.text);
        const inputRows = result.input.trim().split(/\r?\n/);
        const phases = [
            { title: mpiText("1 / 3 · Бастапқы деректер", "1 / 3 · Исходные данные"), data: inputRows.map((row, rank) => `P${rank}: ${row}`), active: [] },
            { title: mpiText("2 / 3 · MPI операциясы", "2 / 3 · Операция MPI"), data: [window.mpiTaskTranslation?.(task.id)?.solution || task.solution], active: group.map(row => row.rank) },
            { title: mpiText("3 / 3 · Рангтердегі нәтиже", "3 / 3 · Результат по рангам"), data: [terminalText(result.rows)], active: group.map(row => row.rank) }
        ];
        const phase = phases[step];
        description.textContent = phase.title;
        listing.textContent = phase.data.join("\n");
        drawProcessMap(canvas, processGeometry(Number(task.id), result.input), phase.active);
        prev.disabled = step === 0;
        next.disabled = step === phases.length - 1;
    }
    function move(delta) { stop(); step = Math.max(0, Math.min(2, step + delta)); draw(); }
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    play.addEventListener("click", () => {
        if (timer) { stop(); return; }
        if (step === 2) step = 0;
        mpiLabel(play, "Тоқтату", "Пауза");
        draw();
        timer = setInterval(() => {
            step++;
            if (step === 2) stop();
            draw();
        }, 1300);
    });
    trace.addEventListener("toggle", () => { if (trace.open) draw(); else stop(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    document.addEventListener("mpi-preference-change", () => {
        play.hidden = motion.matches;
        canvas.setAttribute("aria-label", mpiText("MPI процестерінің сызбасы", "Схема процессов MPI"));
        draw();
    });
    motion.addEventListener("change", () => { play.hidden = motion.matches; if (motion.matches) stop(); });
    trace.hidden = true;
    return nextResult => {
        result = nextResult;
        trace.hidden = !result;
        step = 0;
        stop();
        draw();
    };
}

function setupRankEditor(form, input, id, setExample) {
    const container = practiceElement("div", undefined, "mpi-rank-tools");
    const actions = practiceElement("div", undefined, "actions");
    const process = practiceElement("select");
    process.id = `mpi-count-${id}`;
    const label = mpiLabel(practiceElement("label"), "Процестер саны", "Число процессов");
    label.htmlFor = process.id;
    const counts = processCounts(id);
    for (const count of counts) {
        const option = practiceElement("option", count);
        option.value = count;
        process.append(option);
    }
    const rankButton = mpiLabel(practiceElement("button"), "Рангтер бойынша", "По рангам");
    const clear = mpiLabel(practiceElement("button"), "Тазалау", "Очистить");
    for (const button of [rankButton, clear]) button.type = "button";
    const rankFields = practiceElement("div", undefined, "mpi-rank-fields");
    rankFields.id = `mpi-ranks-${id}`;
    rankFields.hidden = true;
    rankButton.setAttribute("aria-controls", rankFields.id);
    rankButton.setAttribute("aria-pressed", "false");
    actions.append(label, process, rankButton, clear);
    container.append(actions, rankFields);
    input.before(container);
    const inputLabel = form.querySelector(`label[for="${input.id}"]`);
    const strip = practiceElement("div", undefined, "mpi-process-strip");
    strip.setAttribute("aria-label", mpiText("MPI рангтері", "Ранги MPI"));
    actions.after(strip);

    function updateStrip(k) {
        const visible = Math.min(24, k);
        strip.replaceChildren(...Array.from({ length: visible }, (_, rank) => practiceElement("span", `P${rank}`)));
        if (visible < k) strip.append(practiceElement("span", `+${k - visible}`));
    }
    function updateFields() {
        if (rankFields.hidden) return;
        const rows = input.value.split(/\r?\n/);
        rankFields.replaceChildren();
        rows.forEach((row, rank) => {
            const wrapper = practiceElement("label", `P${rank}`);
            const rankInput = practiceElement("input");
            rankInput.type = "text";
            rankInput.spellcheck = false;
            rankInput.value = row === "—" ? "" : row;
            rankInput.addEventListener("input", () => {
                const values = [...rankFields.querySelectorAll("input")].map(field => field.value.trim() || "—");
                input.value = values.join("\n");
                input.dispatchEvent(new Event("input", { bubbles: true }));
            });
            wrapper.append(rankInput);
            rankFields.append(wrapper);
        });
    }
    rankButton.addEventListener("click", () => {
        rankFields.hidden = !rankFields.hidden;
        input.hidden = inputLabel.hidden = !rankFields.hidden;
        rankButton.setAttribute("aria-pressed", String(!rankFields.hidden));
        mpiLabel(rankButton, ...(rankFields.hidden ? ["Рангтер бойынша", "По рангам"] : ["Жолдар бойынша", "Текстовый ввод"]));
        updateFields();
    });
    process.addEventListener("change", () => setExample(Number(process.value)));
    clear.addEventListener("click", () => {
        input.value = Array(Number(process.value) || 1).fill("—").join("\n");
        updateFields();
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return {
        refresh(source, redraw = true) {
            const k = lineCount(source);
            process.value = counts.includes(k) ? k : "";
            updateStrip(k);
            if (redraw) updateFields();
        },
        current() { return Number(process.value); }
    };
}

let sourceDocument;
async function sourceCode(id) {
    if (!sourceDocument) {
        sourceDocument = fetch("code.html").then(response => {
            if (!response.ok) throw new Error("Source unavailable");
            return response.text();
        }).then(html => new DOMParser().parseFromString(html, "text/html"))
            .catch(error => { sourceDocument = undefined; throw error; });
    }
    return (await sourceDocument).getElementById("source-" + id)?.textContent || "";
}

function createReportDialog() {
    const dialog = practiceElement("dialog", undefined, "mpi-report-dialog");
    const form = practiceElement("form");
    const title = mpiLabel(practiceElement("h2"), "PDF есебін баптау", "Настройка отчёта PDF");
    title.id = "mpi-report-title";
    dialog.setAttribute("aria-labelledby", title.id);
    form.append(title);
    for (const [name, kk, ru] of [
        ["student", "Студенттің аты-жөні", "ФИО студента"],
        ["group", "Оқу тобы", "Учебная группа"],
        ["teacher", "Оқытушы", "Преподаватель"]
    ]) {
        const label = practiceElement("label");
        const input = practiceElement("input");
        input.type = "text";
        input.name = name;
        input.maxLength = 120;
        label.append(mpiLabel(practiceElement("span"), kk, ru), input);
        form.append(label);
    }
    const scopes = practiceElement("fieldset");
    scopes.append(mpiLabel(practiceElement("legend"), "Есеп ауқымы", "Объём отчёта"));
    for (const [value, kk, ru] of [["single", "Ағымдағы тапсырма", "Текущая задача"], ["module", "Толық модуль", "Весь модуль"]]) {
        const label = practiceElement("label");
        const input = practiceElement("input");
        input.type = "radio"; input.name = "scope"; input.value = value;
        input.checked = value === "single";
        label.append(input, " ", mpiLabel(practiceElement("span"), kk, ru));
        scopes.append(label, " ");
    }
    const code = practiceElement("label");
    const checkbox = practiceElement("input");
    checkbox.type = "checkbox"; checkbox.name = "code";
    code.className = "mpi-report-check";
    code.append(checkbox, " ", mpiLabel(practiceElement("span"), "C кодын қосу", "Включить код на C"));
    const buttons = practiceElement("div", undefined, "actions");
    const cancel = mpiLabel(practiceElement("button"), "Болдырмау", "Отмена");
    cancel.type = "button";
    cancel.addEventListener("click", () => dialog.close());
    const submit = mpiLabel(practiceElement("button"), "PDF шығару", "Сохранить PDF");
    submit.type = "submit";
    buttons.append(cancel, submit);
    form.append(scopes, code, buttons);
    dialog.append(form);
    document.body.append(dialog);
    let target;
    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!target || submit.disabled) return;
        submit.disabled = true;
        try {
            await target(Object.fromEntries(new FormData(form)), () => dialog.close());
        } catch {
            report(mpiText("PDF есебін дайындау мүмкін болмады.", "Не удалось подготовить PDF."));
        } finally {
            submit.disabled = false;
        }
    });
    return callback => {
        target = callback;
        form.elements.scope.value = "single";
        dialog.showModal();
    };
}

function appendTaskNavigation(details, task, tasks) {
    const index = tasks.indexOf(task);
    const navigation = practiceElement("nav", undefined, "mpi-task-nav");
    navigation.setAttribute("aria-label", mpiText("Тапсырмалар арасында өту", "Переход между задачами"));
    for (const [target, kk, ru] of [
        [tasks[index - 1], "Алдыңғы тапсырма", "Предыдущая задача"],
        [tasks[index + 1], "Келесі тапсырма", "Следующая задача"]
    ]) {
        if (!target) continue;
        const anchor = mpiLabel(practiceElement("a", undefined, "task-link"), `${kk} · MPIBegin${target.id}`, `${ru} · MPIBegin${target.id}`);
        anchor.href = `${target.module}.html#task-${target.id}`;
        navigation.append(anchor);
    }
    details.querySelector(".task-body").append(navigation);

    const inline = practiceElement("details", undefined, "mpi-inline-code");
    const summary = mpiLabel(practiceElement("summary"), "C кодын осы бетте көру", "Посмотреть код на C на этой странице");
    const code = practiceElement("pre");
    inline.append(summary, code);
    navigation.before(inline);
    inline.addEventListener("toggle", async () => {
        if (!inline.open || code.textContent) return;
        try {
            code.textContent = await sourceCode(task.id) || mpiText("Код табылмады.", "Код не найден.");
        } catch {
            code.textContent = mpiText("Кодты «Бастапқы кодты көру» сілтемесімен ашыңыз.", "Откройте код по ссылке «Исходный код».");
        }
    });
}

function initializeLearningPages(tasks, functions) {
    const catalog = document.getElementById("practice-catalog");
    if (catalog) {
        const select = document.getElementById("catalog-module");
        const query = document.getElementById("catalog-query");
        const options = new URLSearchParams(location.search);
        const requested = options.get("module");
        if ([...select.options].some(item => item.value === requested)) select.value = requested;
        const visible = document.getElementById("catalog-tasks");
        function render() {
            const term = query.value.trim().toLocaleLowerCase();
            const found = tasks.filter(task => {
                const translation = window.mpiTaskTranslation?.(task.id);
                return (!select.value || task.module === "module-" + select.value) &&
                    `MPIBegin${task.id} ${task.title} ${translation?.title || ""}`.toLocaleLowerCase().includes(term);
            });
            visible.replaceChildren();
            for (const task of found) {
                const li = practiceElement("li");
                const title = window.mpiTaskTranslation?.(task.id)?.title || task.title;
                const link = practiceElement("a", `MPIBegin${task.id} · ${mpiText(task.title, title)}`);
                link.href = `${task.module}.html#task-${task.id}`;
                try {
                    if (localStorage.getItem("mpi-practice-complete:" + task.id)) link.textContent += " ✓";
                } catch { /* browser storage is optional */ }
                li.append(link);
                visible.append(li);
            }
            if (!found.length) visible.append(practiceElement("li", mpiText("Тапсырма табылмады.", "Задачи не найдены.")));
        }
        select.addEventListener("change", () => {
            const url = new URL(location.href);
            if (select.value) url.searchParams.set("module", select.value);
            else url.searchParams.delete("module");
            if (url.protocol !== "file:") history.replaceState(null, "", url);
            render();
        });
        query.addEventListener("input", render);
        document.addEventListener("mpi-preference-change", render);
        window.addEventListener("storage", render);
        render();
    }

    const reference = document.getElementById("mpi-reference-list");
    if (reference) {
        const filter = document.getElementById("mpi-function-query");
        function render() {
            const term = filter.value.trim().toLowerCase();
            reference.replaceChildren();
            for (const [key, [description, url]] of Object.entries(functions)) {
                const api = description.match(/MPI_[A-Za-z0-9_]+/g)?.find(name => name.toLowerCase() === key) || "MPI_" + key.slice(4);
                const short = window.mpiFunctionTranslation?.(key) || description;
                if (!(api + " " + description + " " + short).toLowerCase().includes(term)) continue;
                const item = practiceElement("details", undefined, "task");
                const summary = practiceElement("summary", api);
                const body = practiceElement("div", undefined, "task-body");
                const link = mpiLabel(practiceElement("a"), "Теория мен есептер", "Теория и задачи");
                link.href = url;
                body.append(practiceElement("p", mpiText(description, short)));
                if (mpiSignatures[key]) body.append(practiceElement("pre", mpiSignatures[key], "mpi-signature"));
                body.append(link);
                item.append(summary, body);
                reference.append(item);
            }
            if (!reference.childElementCount) reference.append(practiceElement("p", mpiText("Функция табылмады.", "Функции не найдены.")));
        }
        filter.addEventListener("input", render);
        document.addEventListener("mpi-preference-change", render);
        render();
    }
}
