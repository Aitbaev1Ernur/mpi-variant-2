"use strict";

(function () {
    const modules = [
        ["Бағдарламаларды параллель режимде орындау", "Параллельное выполнение программ", "Каждый процесс MPI выполняет программу со своим рангом и отдельной памятью. MPI_Init запускает среду, MPI_Comm_size сообщает число процессов, MPI_Comm_rank сообщает ранг, а MPI_Finalize завершает работу."],
        ["Екі процесс арасында хабарлама жіберу", "Передача сообщений между процессами", "MPI_Send и MPI_Recv используют совместимые типы, коммуникатор, ранг источника и тег. MPI_Probe позволяет узнать параметры сообщения до получения, а MPI_Sendrecv совмещает отправку и приём."],
        ["Редукция операциялары және құрама дерек түрлері", "Редукция и составные типы данных", "Редукции объединяют данные процессов по позициям. MPI_Reduce возвращает итог заданному процессу, MPI_Allreduce всем участникам, а MPI_Scan вычисляет префиксы. Производные типы и MPI_Pack позволяют отправлять связанные значения одним сообщением."],
        ["Ұжымдық операциялар және коммуникаторлар құру", "Коллективные операции и коммуникаторы", "Участники коммуникатора вызывают коллективные операции в одинаковом порядке. Gather собирает данные, Scatterv распределяет блоки переменной длины, Alltoall выполняет обмен между всеми. MPI_Comm_split создаёт подгруппы."],
        ["Виртуалды топологияларды пайдалану", "Виртуальные топологии", "Декартова топология задаёт координаты и периодичность, а графовая описывает произвольных соседей. MPI_Cart_sub создаёт подрешётки, MPI_Cart_shift находит ранги соседей."],
    ];
    const rows = `3|Удвоение числа|Каждый процесс получает число. На чётных рангах оно целое, на нечётных вещественное. Выведите удвоенное значение.|Умножьте значение каждого ранга на два.
5|Сумма и среднее|На каждом ранге даны N и N чисел. Чётные ранги выводят сумму, нечётные среднее.|Сложите N чисел. На нечётном ранге разделите сумму на N.
9|Приём четырёх чисел с каждого ранга|Каждый ненулевой процесс отправляет четыре целых числа рангу 0. Выведите их в порядке рангов отправителей.|Соберите блоки по четыре значения на ранге 0.
13|Рассылка по одному и передача остатка|Ранг 0 распределяет N чисел. По одному получают ранги от 1 до K−2, весь остаток получает последний.|Разделите список на одиночные элементы и последний блок.
15|Приём от неизвестного отправителя|Только один ненулевой процесс отправляет свой непустой список. На ранге 0 выведите значения и ранг отправителя.|Определите источник и длину сообщения с помощью MPI_Probe.
20|Обмен с соседями по кольцу|Каждый ранг отправляет первое целое число предыдущему, второе следующему. Кольцо замкнуто.|Получите второе число слева и первое число справа.
21|Отправка по заданному рангу|Каждый процесс получает число A и адрес N. Адреса образуют перестановку рангов 0…K−1.|Сопоставьте значение и отправителя с каждым адресом.
25|Обмен с симметричным рангом|Ранги r и K−1−r обмениваются вещественными числами.|Установите партнёра по формуле K−1−r.
26|Сбор чисел по заданным позициям|Ненулевые ранги передают A и уникальную позицию N от 1 до K−1. Выведите последовательность на ранге 0.|Отсортируйте полученные значения по позиции N.
28|Рассылка чисел смешанного типа|На ранге 0 для каждого получателя есть пара T, A. При T=0 число A целое, при T=1 вещественное.|Прочитайте тип T и значение A для каждого получателя.
49|Поэлементный минимум|На каждом ранге дан список из K+5 чисел. Найдите минимум каждой позиции на ранге 0.|Выполните MPI_Reduce с операцией MPI_MIN.
51|Поэлементное произведение|Перемножьте числа на одинаковых позициях списков длиной K+5 и передайте ответ всем.|Выполните MPI_Allreduce с операцией MPI_PROD.
54|Максимум с распределением результата|Найдите максимумы для списков длиной 2K и раздайте по два результата каждому рангу.|Примените MPI_Reduce_scatter с MPI_MAX и блоками длиной 2.
57|Префиксный максимум|Для каждого ранга r найдите поэлементный максимум среди рангов от 0 до r.|Выполните включающее префиксное вычисление MPI_Scan.
58|Передача целочисленных троек|На ранге 0 дано K−1 троек целых чисел. Передайте все тройки ненулевым процессам.|Создайте тип из трёх целых и передайте массив троек.
63|Сбор смешанных троек|Каждый ненулевой процесс отправляет одно вещественное и два целых значения рангу 0.|Опишите записи производным типом и соберите их по рангу.
65|Сбор неодинакового числа троек|Ранг r отправляет r троек. В каждой два целых и одно вещественное число.|Соберите записи на ранге 0 с учётом длины блока отправителя.
66|Упаковка двух списков|Передайте с ранга 0 список из K целых и список из K вещественных чисел.|Упакуйте оба списка, передайте буфер и распакуйте в исходном порядке.
70|Упаковка списка произвольной длины|Ранг r отправляет вещественное число и r целых рангу 0.|Сохраните типы при упаковке и распаковке каждого сообщения.
32|Сбор по одному числу|Каждый процесс передаёт одно вещественное значение рангу 0.|Соберите значения с MPI_Gather.
33|Сбор пятёрок целых чисел|Каждый процесс передаёт пять целых чисел рангу 0.|Соберите блоки длиной 5 с MPI_Gather.
39|Распределение перекрывающихся троек|На ранге 0 есть K+2 чисел. Ранг r получает три числа, начиная с позиции r+1.|Распределите тройки с помощью MPI_Scatterv.
41|Общий сбор четвёрок|Соберите четыре целых числа каждого процесса и передайте полный список всем.|Используйте MPI_Allgather с блоками длиной 4.
44|Обмен тройками между всеми|Разбейте 3K целых чисел каждого процесса на K троек и отправьте по одной каждому рангу.|Используйте MPI_Alltoall с блоками длиной 3.
46|Обмен перекрывающимися парами|Каждый процесс распределяет пары из списка K+1 чисел со сдвигом на один элемент.|Используйте MPI_Alltoallv с нужными смещениями.
72|Коммуникатор нечётных рангов|Каждый нечётный ранг получает два числа. Соберите их у всех участников нечётной группы.|Выделите нечётные ранги и выполните MPI_Allgather.
74|Минимумы по чётным рангам|На каждом чётном ранге есть три числа. Выведите минимумы трёх позиций на ранге 0.|Создайте коммуникатор чётных рангов и примените MPI_Reduce.
77|Сбор значений выбранной группы|Участвуют только ранги с флагом 1. Соберите их значения у первого участника.|Разделите коммуникатор по флагу и выполните MPI_Gather.
79|Общий сбор выбранной группы|Участвуют только ранги с флагом 1. Все участники получают полный список.|Разделите коммуникатор и выполните MPI_Allgather.
81|Сумма выбранной группы|Найдите сумму значений рангов с флагом 1. Объявите её каждому участнику.|Выполните MPI_Allreduce с MPI_SUM в подгруппе.
83|Координаты в двумерной решётке|При заданном N, делящем K, создайте решётку N × K/N и найдите координаты каждого ранга.|Используйте MPI_Cart_create и MPI_Cart_coords.
86|Рассылка по столбцам|Создайте решётку N × 2. Ранги 0 и 1 передают своё число каждому рангу своего столбца.|Выделите столбцы с MPI_Cart_sub и сделайте MPI_Bcast.
89|Сбор строк трёхмерной решётки|Для K=8 или 12 создайте решётку 2 × 2 × K/4. Первые ранги каждой строки выводят значения строки.|Соберите строки в подкоммуникаторах MPI_Cart_sub.
94|Ранги по периодическим координатам|Задана решётка M × N, второй размер периодичен. Найдите ранг по координатам X,Y. Для недопустимой строки выведите −1.|Обратите номер столбца по модулю N и вычислите ранг.
97|Циклический сдвиг матриц|В решётке 2 × 2 × K/4 выполните циклическую отправку по последнему измерению.|Найдите соседа с MPI_Cart_shift и обменяйтесь значениями.
100|Обмен в звёздном графе|Ранги объединены в тройки. Один процесс каждой тройки связан с центральным рангом 0. Обменяйтесь числами с соседями.|Создайте граф и выведите полученные значения по рангу отправителя.`;
    const data = Object.fromEntries(rows.split("\n").map(row => {
        const [id, title, condition, solution] = row.split("|");
        return [id, { title, condition, solution }];
    }));
    window.mpiTaskTranslation = id => data[id];
    function mark(element, ru) {
        if (!element || !ru) return;
        element.dataset.kk = element.textContent;
        element.dataset.ru = ru;
    }
    function rich(element, ru) {
        if (!element || !ru) return;
        const original = element.cloneNode(true);
        function update() {
            if (document.documentElement.lang === "ru") element.textContent = ru;
            else element.replaceChildren(...[...original.childNodes].map(node => node.cloneNode(true)));
        }
        update();
        document.addEventListener("mpi-preference-change", update);
    }
    document.addEventListener("DOMContentLoaded", () => {
        modules.forEach(([kk, ru, theory], index) => {
            const id = index + 1;
            mark(document.querySelector(`.module-card[href="module-${id}.html"] strong`), ru);
            mark(document.getElementById("title-" + id), ru);
            const moduleTheory = document.querySelector(`.theory[aria-labelledby="theory-${id}"]`);
            if (moduleTheory) {
                const paras = [...moduleTheory.querySelectorAll("p")];
                const original = paras.map(p => ({ node: p, hidden: p.hidden }));
                const russian = document.createElement("p");
                russian.textContent = theory;
                moduleTheory.append(russian);
                function update() {
                    const isRussian = document.documentElement.lang === "ru";
                    russian.hidden = !isRussian;
                    original.forEach(({ node, hidden }) => { node.hidden = isRussian || hidden; });
                }
                update();
                document.addEventListener("mpi-preference-change", update);
            }
        });
        for (const [id, entry] of Object.entries(data)) {
            const task = document.getElementById("task-" + id);
            if (!task) continue;
            mark(task.querySelector(".task-name"), entry.title);
            const titles = task.querySelectorAll(".task-body > h3");
            rich(titles[0]?.nextElementSibling, entry.condition);
            rich(titles[1]?.nextElementSibling, entry.solution);
        }
        window.mpiRefreshLanguage?.();
    });
})();

function translatePracticeError(message) {
    const templates = [
        [/^Ранг (\d+) · орын (\d+)\. Мына мәнді енгізіңіз: (.*)$/, (rank, position, type) => `Ранг ${rank}, позиция ${position}. Введите ${type.startsWith("бүтін") ? "целое число" : "число"}.`],
        [/^Ранг (\d+)\. Артық сандарды өшіріңіз\.$/, rank => `Ранг ${rank}. Удалите лишние значения.`],
        [/^Ранг (\d+)\. Бұл жолға тағы (\d+) сан енгізіңіз\.$/, (rank, count) => `Ранг ${rank}. Введите ещё ${count} чисел.`]
    ];
    for (const [pattern, format] of templates) {
        const parts = pattern.exec(message);
        if (parts) return format(...parts.slice(1));
    }
    return "Входные данные не соответствуют условию задачи. Проверьте число процессов и значения.";
}

const mpiRussianFunctions = {
    mpi_init:"Инициализирует среду MPI.", mpi_finalize:"Завершает работу MPI.", mpi_comm_rank:"Определяет ранг вызывающего процесса в коммуникаторе.", mpi_comm_size:"Возвращает число процессов в коммуникаторе.", mpi_comm_world:"Коммуникатор со всеми запущенными процессами.",
    mpi_send:"Отправляет сообщение указанному рангу.", mpi_recv:"Получает сообщение в заданный буфер.", mpi_probe:"Определяет доступное сообщение без его получения.", mpi_get_count:"Определяет число элементов в полученном сообщении.", mpi_any_source:"Позволяет принять сообщение от любого ранга.", mpi_any_tag:"Позволяет принять сообщение с любым тегом.",
    mpi_sendrecv:"Выполняет отправку и получение одним вызовом.", mpi_sendrecv_replace:"Выполняет обмен, используя общий буфер отправки и приёма.", mpi_reduce:"Объединяет значения на корневом ранге.", mpi_allreduce:"Возвращает результат редукции всем процессам.", mpi_reduce_scatter:"Объединяет данные и распределяет части результата.", mpi_scan:"Вычисляет включающую префиксную редукцию.",
    mpi_min:"Операция выбора минимума.", mpi_max:"Операция выбора максимума.", mpi_prod:"Операция умножения.", mpi_sum:"Операция суммирования.",
    mpi_type_commit:"Подготавливает производный тип к использованию.", mpi_type_contiguous:"Создаёт производный тип из последовательных элементов.", mpi_type_create_struct:"Создаёт тип с блоками разных типов и смещений.", mpi_type_create_resized:"Задаёт новое смещение и протяжённость производного типа.", mpi_pack:"Упаковывает набор значений в буфер.", mpi_unpack:"Извлекает значения из упакованного буфера.",
    mpi_bcast:"Рассылает одно сообщение всем процессам.", mpi_gather:"Собирает блоки на корневом ранге.", mpi_allgather:"Собирает блоки и возвращает их всем.", mpi_scatterv:"Раздаёт блоки неодинаковой длины.", mpi_alltoall:"Обменивается фиксированными блоками между всеми.", mpi_alltoallv:"Обменивается разноразмерными блоками между всеми.",
    mpi_comm_group:"Получает локальную группу коммуникатора.", mpi_group_excl:"Создаёт группу без указанных рангов.", mpi_comm_create:"Создаёт коммуникатор на основе группы.", mpi_comm_split:"Разбивает процессы на коммуникаторы по значению color.",
    mpi_cart_create:"Создаёт декартов коммуникатор.", mpi_cart_coords:"Возвращает координаты декартова ранга.", mpi_cart_rank:"Возвращает ранг по декартовым координатам.", mpi_cart_sub:"Создаёт подрешётки по указанным измерениям.", mpi_cart_shift:"Возвращает ранги соседей при сдвиге.",
    mpi_graph_create:"Создаёт коммуникатор с топологией графа.", mpi_graph_neighbors_count:"Сообщает число соседей указанного ранга.", mpi_graph_neighbors:"Возвращает ранги соседей в графе."
};
window.mpiFunctionTranslation = key => mpiRussianFunctions[key];

const mpiSignatures = {
    mpi_init: "int MPI_Init(int *argc, char ***argv);",
    mpi_finalize: "int MPI_Finalize(void);",
    mpi_comm_rank: "int MPI_Comm_rank(MPI_Comm comm, int *rank);",
    mpi_comm_size: "int MPI_Comm_size(MPI_Comm comm, int *size);",
    mpi_send: "int MPI_Send(const void *buf, int count, MPI_Datatype datatype, int dest, int tag, MPI_Comm comm);",
    mpi_recv: "int MPI_Recv(void *buf, int count, MPI_Datatype datatype, int source, int tag, MPI_Comm comm, MPI_Status *status);",
    mpi_probe: "int MPI_Probe(int source, int tag, MPI_Comm comm, MPI_Status *status);",
    mpi_get_count: "int MPI_Get_count(const MPI_Status *status, MPI_Datatype datatype, int *count);",
    mpi_sendrecv: "int MPI_Sendrecv(const void *sendbuf, int sendcount, MPI_Datatype sendtype, int dest, int sendtag, void *recvbuf, int recvcount, MPI_Datatype recvtype, int source, int recvtag, MPI_Comm comm, MPI_Status *status);",
    mpi_sendrecv_replace: "int MPI_Sendrecv_replace(void *buf, int count, MPI_Datatype datatype, int dest, int sendtag, int source, int recvtag, MPI_Comm comm, MPI_Status *status);",
    mpi_reduce: "int MPI_Reduce(const void *sendbuf, void *recvbuf, int count, MPI_Datatype datatype, MPI_Op op, int root, MPI_Comm comm);",
    mpi_allreduce: "int MPI_Allreduce(const void *sendbuf, void *recvbuf, int count, MPI_Datatype datatype, MPI_Op op, MPI_Comm comm);",
    mpi_reduce_scatter: "int MPI_Reduce_scatter(const void *sendbuf, void *recvbuf, const int recvcounts[], MPI_Datatype datatype, MPI_Op op, MPI_Comm comm);",
    mpi_scan: "int MPI_Scan(const void *sendbuf, void *recvbuf, int count, MPI_Datatype datatype, MPI_Op op, MPI_Comm comm);",
    mpi_type_commit: "int MPI_Type_commit(MPI_Datatype *datatype);",
    mpi_type_contiguous: "int MPI_Type_contiguous(int count, MPI_Datatype oldtype, MPI_Datatype *newtype);",
    mpi_type_create_struct: "int MPI_Type_create_struct(int count, const int blocks[], const MPI_Aint offsets[], const MPI_Datatype types[], MPI_Datatype *newtype);",
    mpi_type_create_resized: "int MPI_Type_create_resized(MPI_Datatype oldtype, MPI_Aint lb, MPI_Aint extent, MPI_Datatype *newtype);",
    mpi_pack: "int MPI_Pack(const void *inbuf, int incount, MPI_Datatype datatype, void *outbuf, int outsize, int *position, MPI_Comm comm);",
    mpi_unpack: "int MPI_Unpack(const void *inbuf, int insize, int *position, void *outbuf, int outcount, MPI_Datatype datatype, MPI_Comm comm);",
    mpi_bcast: "int MPI_Bcast(void *buffer, int count, MPI_Datatype datatype, int root, MPI_Comm comm);",
    mpi_gather: "int MPI_Gather(const void *sendbuf, int sendcount, MPI_Datatype sendtype, void *recvbuf, int recvcount, MPI_Datatype recvtype, int root, MPI_Comm comm);",
    mpi_allgather: "int MPI_Allgather(const void *sendbuf, int sendcount, MPI_Datatype sendtype, void *recvbuf, int recvcount, MPI_Datatype recvtype, MPI_Comm comm);",
    mpi_scatterv: "int MPI_Scatterv(const void *sendbuf, const int sendcounts[], const int displs[], MPI_Datatype sendtype, void *recvbuf, int recvcount, MPI_Datatype recvtype, int root, MPI_Comm comm);",
    mpi_alltoall: "int MPI_Alltoall(const void *sendbuf, int sendcount, MPI_Datatype sendtype, void *recvbuf, int recvcount, MPI_Datatype recvtype, MPI_Comm comm);",
    mpi_alltoallv: "int MPI_Alltoallv(const void *sendbuf, const int sendcounts[], const int sdispls[], MPI_Datatype sendtype, void *recvbuf, const int recvcounts[], const int rdispls[], MPI_Datatype recvtype, MPI_Comm comm);",
    mpi_comm_group: "int MPI_Comm_group(MPI_Comm comm, MPI_Group *group);",
    mpi_group_excl: "int MPI_Group_excl(MPI_Group group, int n, const int ranks[], MPI_Group *newgroup);",
    mpi_comm_create: "int MPI_Comm_create(MPI_Comm comm, MPI_Group group, MPI_Comm *newcomm);",
    mpi_comm_split: "int MPI_Comm_split(MPI_Comm comm, int color, int key, MPI_Comm *newcomm);",
    mpi_cart_create: "int MPI_Cart_create(MPI_Comm oldcomm, int ndims, const int dims[], const int periods[], int reorder, MPI_Comm *newcomm);",
    mpi_cart_coords: "int MPI_Cart_coords(MPI_Comm comm, int rank, int maxdims, int coords[]);",
    mpi_cart_rank: "int MPI_Cart_rank(MPI_Comm comm, const int coords[], int *rank);",
    mpi_cart_sub: "int MPI_Cart_sub(MPI_Comm comm, const int remain_dims[], MPI_Comm *newcomm);",
    mpi_cart_shift: "int MPI_Cart_shift(MPI_Comm comm, int direction, int disp, int *source, int *dest);",
    mpi_graph_create: "int MPI_Graph_create(MPI_Comm oldcomm, int nnodes, const int index[], const int edges[], int reorder, MPI_Comm *newcomm);",
    mpi_graph_neighbors_count: "int MPI_Graph_neighbors_count(MPI_Comm comm, int rank, int *nneighbors);",
    mpi_graph_neighbors: "int MPI_Graph_neighbors(MPI_Comm comm, int rank, int maxneighbors, int neighbors[]);"
};
