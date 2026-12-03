"use strict";

const questions = [
    {
        module: 1,
        prompt: "MPI ортасын қай функция іске қосады?",
        options: ["MPI_Finalize", "MPI_Init", "MPI_Comm_size", "MPI_Comm_rank"],
        correct: 1,
        explanation: "MPI_Init MPI ортасын іске қосады. MPI_Finalize оның жұмысын аяқтайды."
    },
    {
        module: 1,
        prompt: "MPI_COMM_WORLD ішінде 4 процесс болса, олардың рангтері қандай?",
        options: ["1, 2, 3, 4", "0, 1, 2, 4", "0, 0, 0, 0", "0, 1, 2, 3"],
        correct: 3,
        explanation: "K процесс бар коммуникаторда рангтер 0-ден K − 1-ге дейін нөмірленеді."
    },
    {
        module: 2,
        prompt: "MPI_Recv кез келген жіберушіден қабылдауы үшін жіберуші рангіне қандай мән беріледі?",
        options: ["MPI_ANY_SOURCE", "MPI_ANY_TAG", "MPI_COMM_WORLD", "MPI_INT"],
        correct: 0,
        explanation: "MPI_ANY_SOURCE кез келген жіберушіге, ал MPI_ANY_TAG кез келген тегке сәйкес келеді."
    },
    {
        module: 2,
        prompt: "Хабарламаны қабылдамай тұрып оның мәртебесін қай функция анықтайды?",
        options: ["MPI_Send", "MPI_Recv", "MPI_Probe", "MPI_Get_count"],
        correct: 2,
        explanation: "MPI_Probe хабарламаның мәртебесін береді. MPI_Get_count осы мәртебе бойынша элементтер санын анықтайды."
    },
    {
        module: 3,
        prompt: "Екі процесс [2, 7] және [4, 3] тізімдеріне MPI_MIN қолданса, нәтиже қандай?",
        options: ["[2, 7]", "[2, 3]", "[4, 7]", "[6, 10]"],
        correct: 1,
        explanation: "MPI_MIN әр позициядағы ең кіші мәнді таңдайды. Бірінші позицияда ол 2, екіншісінде 3."
    },
    {
        module: 3,
        prompt: "Редукция нәтижесін коммуникатордағы барлық процеске қай функция береді?",
        options: ["MPI_Reduce", "MPI_Scan", "MPI_Pack", "MPI_Allreduce"],
        correct: 3,
        explanation: "MPI_Allreduce бірдей редукция нәтижесін барлық қатысушыға береді."
    },
    {
        module: 4,
        prompt: "Барлық процестің дерегін бір түбір процеске қай ұжымдық операция жинайды?",
        options: ["MPI_Gather", "MPI_Allgather", "MPI_Scatterv", "MPI_Alltoall"],
        correct: 0,
        explanation: "MPI_Gather деректерді түбір процеске жинайды. MPI_Allgather жиналған деректерді әр қатысушыға жеткізеді."
    },
    {
        module: 4,
        prompt: "Процестерді белгі бойынша бөлу және әр топ үшін коммуникатор құру үшін қай функция қолданылады?",
        options: ["MPI_Comm_rank", "MPI_Group_excl", "MPI_Comm_split", "MPI_Comm_size"],
        correct: 2,
        explanation: "MPI_Comm_split бірдей белгі берілген процестерді жаңа коммуникаторға біріктіреді."
    },
    {
        module: 5,
        prompt: "Декарттық торда процесс рангі бойынша оның координаталарын қай функция табады?",
        options: ["MPI_Cart_rank", "MPI_Cart_coords", "MPI_Cart_sub", "MPI_Graph_neighbors"],
        correct: 1,
        explanation: "MPI_Cart_coords рангтен координаталарды табады. MPI_Cart_rank координаталар бойынша рангті анықтайды."
    },
    {
        module: 5,
        prompt: "Үш бағаны бар периодты торда соңғы бағаннан оңға бір қадам жылжысаңыз, қай бағанға өтесіз?",
        options: ["Екінші бағанға", "Үшінші бағанға", "Тордың сыртына", "Бірінші бағанға"],
        correct: 3,
        explanation: "Периодты өлшемде соңғы ұяшықтан кейін бірінші ұяшық келеді."
    }
];

const russian = [
    ["Какая функция запускает среду MPI?", "MPI_Init запускает среду, а MPI_Finalize завершает её работу."],
    ["Каковы ранги четырёх процессов в MPI_COMM_WORLD?", "В коммуникаторе из K процессов ранги идут от 0 до K − 1."],
    ["Какой ранг источника указать в MPI_Recv, чтобы принять сообщение от любого процесса?", "MPI_ANY_SOURCE допускает любого отправителя. MPI_ANY_TAG допускает любой тег."],
    ["Какая функция определяет статус сообщения до его получения?", "MPI_Probe возвращает статус, а MPI_Get_count определяет число элементов по этому статусу."],
    ["Каков результат MPI_MIN для массивов [2, 7] и [4, 3]?", "Минимум в первой позиции равен двум, а во второй трём."],
    ["Какая функция возвращает итог редукции всем участникам коммуникатора?", "MPI_Allreduce возвращает общий результат редукции каждому участнику."],
    ["Какая коллективная операция собирает данные всех процессов у корневого процесса?", "MPI_Gather собирает данные у корня, а MPI_Allgather раздаёт результаты всем."],
    ["Какая функция делит процессы по признаку и создаёт отдельный коммуникатор для каждой группы?", "MPI_Comm_split объединяет процессы с одинаковым значением color."],
    ["Какая функция находит координаты процесса по рангу в декартовой решётке?", "MPI_Cart_coords преобразует ранг в координаты. MPI_Cart_rank выполняет обратное преобразование."],
    ["Куда ведёт шаг вправо из последнего столбца периодической решётки из трёх столбцов?", "Периодический размер замыкается, поэтому после последней ячейки идёт первая.", ["Во второй столбец", "В третий столбец", "За пределы решётки", "В первый столбец"]]
];
const form = document.getElementById("quiz-form");
const questionList = document.getElementById("quiz-questions");
const progress = document.getElementById("quiz-progress");
const progressText = document.getElementById("quiz-progress-text");
const results = document.getElementById("quiz-results");
const scoreHeading = document.getElementById("quiz-score");
const review = document.getElementById("quiz-review");
const moduleFilter = document.getElementById("quiz-module");
const choice = new Map();
let reviewing = false;
const selectedQuestions = () => questions.map((question, index) => ({ ...question, index }))
    .filter(question => !moduleFilter.value || String(question.module) === moduleFilter.value);
const promptFor = question => mpiText(question.prompt, russian[question.index][0]);
const explanationFor = question => mpiText(question.explanation, russian[question.index][1]);
const optionFor = (question, index) => mpiText(question.options[index], russian[question.index][2]?.[index] || question.options[index]);

function feedbackFor(question, selected) {
    const correct = selected === question.correct;
    const expected = optionFor(question, question.correct);
    const chosen = optionFor(question, selected);
    return correct ? mpiText(`Дұрыс: ${expected}`, `Верно: ${expected}`) :
        mpiText(`Сіздің жауабыңыз: ${chosen}. Дұрыс жауап: ${expected}.`, `Ваш ответ: ${chosen}. Правильный ответ: ${expected}.`);
}

function renderProgress() {
    const list = selectedQuestions();
    const answered = list.filter(question => choice.has(question.index)).length;
    const score = list.filter(question => choice.get(question.index) === question.correct).length;
    progress.max = list.length;
    progress.value = answered;
    progressText.textContent = mpiText(`Жауап берілді: ${answered} / ${list.length} · Дұрыс: ${score}`, `Отвечено: ${answered} / ${list.length} · Верно: ${score}`);
}

function renderQuestions() {
    questionList.replaceChildren();
    for (const [position, question] of selectedQuestions().entries()) {
        const selected = choice.get(question.index);
        const fieldset = practiceElement("fieldset", undefined, "quiz-question");
        fieldset.append(practiceElement("legend", `${position + 1}. ${promptFor(question)}`));
        const feedback = practiceElement("p");
        feedback.setAttribute("aria-live", "polite");
        question.options.forEach((_, optionIndex) => {
            const input = practiceElement("input");
            input.type = "radio";
            input.name = `question-${question.index}`;
            input.value = optionIndex;
            input.required = true;
            input.checked = selected === optionIndex;
            input.addEventListener("change", () => {
                choice.set(question.index, optionIndex);
                feedback.className = optionIndex === question.correct ? "quiz-correct" : "quiz-incorrect";
                feedback.textContent = feedbackFor(question, optionIndex) + " " + explanationFor(question);
                renderProgress();
            });
            const label = practiceElement("label", undefined, "quiz-option");
            label.append(input, optionFor(question, optionIndex));
            fieldset.append(label);
        });
        if (selected !== undefined) {
            feedback.className = selected === question.correct ? "quiz-correct" : "quiz-incorrect";
            feedback.textContent = feedbackFor(question, selected) + " " + explanationFor(question);
        }
        fieldset.append(feedback);
        questionList.append(fieldset);
    }
    renderProgress();
}

function renderReview() {
    const list = selectedQuestions();
    const score = list.filter(question => choice.get(question.index) === question.correct).length;
    review.replaceChildren();
    for (const question of list) {
        const answer = choice.get(question.index);
        const item = practiceElement("li");
        const link = practiceElement("a", mpiText(`${question.module}-модульдің теориясы`, `Теория модуля ${question.module}`));
        link.href = `module-${question.module}.html#theory-${question.module}`;
        item.append(practiceElement("h4", promptFor(question)), practiceElement("p", feedbackFor(question, answer),
            answer === question.correct ? "quiz-correct" : "quiz-incorrect"), practiceElement("p", explanationFor(question)), link);
        review.append(item);
    }
    const percentage = Math.round(score / list.length * 100);
    scoreHeading.textContent = mpiText(`Нәтиже: ${score} / ${list.length} дұрыс (${percentage}%)`, `Результат: ${score} / ${list.length} верно (${percentage}%)`);
}

moduleFilter.addEventListener("change", () => {
    reviewing = false;
    results.hidden = true;
    form.hidden = false;
    renderQuestions();
});
form.addEventListener("submit", event => {
    event.preventDefault();
    reviewing = true;
    form.hidden = true;
    results.hidden = false;
    renderReview();
    scoreHeading.focus();
});
document.getElementById("quiz-retry").addEventListener("click", () => {
    selectedQuestions().forEach(question => choice.delete(question.index));
    reviewing = false;
    results.hidden = true;
    form.hidden = false;
    renderQuestions();
    document.getElementById("quiz-title").focus();
});
document.addEventListener("mpi-preference-change", () => reviewing ? renderReview() : renderQuestions());
renderQuestions();
form.hidden = false;
