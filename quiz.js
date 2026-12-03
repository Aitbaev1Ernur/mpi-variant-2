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

const form = document.getElementById("quiz-form");
const questionList = document.getElementById("quiz-questions");
const progress = document.getElementById("quiz-progress");
const progressText = document.getElementById("quiz-progress-text");
const results = document.getElementById("quiz-results");
const scoreHeading = document.getElementById("quiz-score");
const review = document.getElementById("quiz-review");

questions.forEach((question, index) => {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "quiz-question";

    const legend = document.createElement("legend");
    legend.textContent = `${index + 1}. ${question.prompt}`;
    fieldset.append(legend);

    question.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "quiz-option";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = `question-${index}`;
        input.value = optionIndex;
        input.required = true;
        label.append(input, option);
        fieldset.append(label);
    });

    questionList.append(fieldset);
});

function updateProgress() {
    const answered = questionList.querySelectorAll("input:checked").length;
    progress.value = answered;
    progressText.textContent = `Жауап берілді: ${answered} / ${questions.length}`;
}

progress.max = questions.length;
updateProgress();
form.hidden = false;
form.addEventListener("change", updateProgress);
window.addEventListener("pageshow", updateProgress);

form.addEventListener("submit", event => {
    event.preventDefault();
    const answers = new FormData(form);
    let score = 0;

    review.replaceChildren();
    questions.forEach((question, index) => {
        const selected = Number(answers.get(`question-${index}`));
        const correct = selected === question.correct;
        if (correct) score += 1;

        const item = document.createElement("li");
        const title = document.createElement("h4");
        title.textContent = question.prompt;

        const feedback = document.createElement("p");
        feedback.className = correct ? "quiz-correct" : "quiz-incorrect";
        feedback.textContent = correct
            ? `Дұрыс: ${question.options[selected]}`
            : `Сіздің жауабыңыз: ${question.options[selected]}. Дұрыс жауап: ${question.options[question.correct]}.`;

        const explanation = document.createElement("p");
        explanation.textContent = question.explanation;

        const link = document.createElement("a");
        link.href = `module-${question.module}.html#theory-${question.module}`;
        link.textContent = `${question.module}-модульдің теориясы`;

        item.append(title, feedback, explanation, link);
        review.append(item);
    });

    const percentage = Math.round(score / questions.length * 100);
    scoreHeading.textContent = `Нәтиже: ${score} / ${questions.length} дұрыс (${percentage}%)`;
    form.hidden = true;
    results.hidden = false;
    scoreHeading.focus();
});

document.getElementById("quiz-retry").addEventListener("click", () => {
    form.reset();
    updateProgress();
    results.hidden = true;
    form.hidden = false;
    document.getElementById("quiz-title").focus();
});
