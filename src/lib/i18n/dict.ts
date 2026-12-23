/**
 * Flat i18n dictionary for every user-visible string. Keys are dotted
 * (`group.subkey`); each entry must supply every locale in `LOCALES` or the
 * TS build will fail. Adding a language = add one field to every entry.
 *
 * Do NOT concatenate user-facing strings. Use `{n}` placeholders and
 * `str.replace("{n}", String(n))`.
 */
export type Locale = "en" | "ru";

export const LOCALES: Locale[] = ["en", "ru"];

// Flat dict — deep keys are `group.key`. Value per locale.
type Entry = Record<Locale, string>;

export const DICT = {
  "proveEdge.readingGuide": {"en":"How to read this estimate","ru":"Как читать расчёт"},
  "oceanKo.previewDetails": {"en":"Rare jackpots and spread","ru":"Редкие джекпоты и разброс"},
  "oceanKo.modelShort": {"en":"Rare jackpots can shift results sharply","ru":"Редкие джекпоты могут сильно менять результат"},
  "oceanReport.modelEstimate": {"en":"Model estimate","ru":"Оценка модели"},
  "oceanReport.aggregateSampleNote": {"en":"More simulations can produce more extreme best and worst outcomes. These curves are sample extremes, not limits on future results.","ru":"Чем больше симуляций, тем дальше могут оказаться лучшие и худшие результаты. Эти линии показывают крайние результаты выборки, а не предел будущих потерь или выигрышей."},
  "oceanReport.showIntervals": {"en":"95% intervals","ru":"95% интервалы"},
  "oceanReport.metricDefinitions": {"en":"What these probabilities mean","ru":"Что означают вероятности"},
  "oceanReport.finishNote": {"en":"Below EV can still mean a profit. Recovery refers to the deepest drawdown.","ru":"Ниже EV — не обязательно в минусе. Восстановление считается после самой глубокой просадки."},
  "oceanReport.chartHelp": {"en":"How to read this chart","ru":"Как читать график"},
  "oceanReport.riskBrief": {"en":"Chance of reaching this depth at any time during the distance.","ru":"Шанс дойти до выбранной глубины хотя бы раз за дистанцию."},
  "app.analysisTools": {"en":"Volume planning","ru":"Планирование дистанции"},
  "app.analysisToolsHint": {"en":"ROI convergence and edge validation","ru":"Сходимость ROI и проверка преимущества"},
  "app.analysisLoading": {"en":"Loading…","ru":"Загрузка…"},
  "oceanReport.fullRiskTail": {"en":"Show the full tail to {max} BI","ru":"Показать полный хвост до {max} BI"},
  "oceanReport.riskAutoRange": {"en":"The axis stops once every shown format is at or below 0.5%. The full tail to {max} BI is behind the checkbox and in the data table.","ru":"Ось заканчивается, когда вероятность у всех показанных форматов не выше 0,5%. Полный хвост до {max} BI — по галочке и в таблице данных."},
  "oceanReport.invalidFields": {"en":"Check these fields: {fields}.","ru":"Проверь поля: {fields}."},
  "oceanReport.openAdvanced": {"en":"Open advanced settings","ru":"Открыть дополнительные настройки"},
  "oceanReport.aggregateTitle": {"en":"Aggregated worst and best runs","ru":"Агрегированные худшие и лучшие раны"},
  "oceanReport.aggregateNote": {"en":"Best and worst results among {samples} runs at each checkpoint, on one scale.","ru":"Крайние результаты {samples} ранов в каждой точке, на одной шкале."},
  "oceanReport.aggregateScale": {"en":"Each line combines results from different runs. All formats share the same BI scale; hide best runs to see the downside in more detail. EV is the selected ROI multiplied by the number of tournaments; in EV-deviation view it is zero.","ru":"Каждая линия собирается из разных ранов. Шкала BI общая для всех форматов; скрой лучшие раны, чтобы подробнее рассмотреть просадки. EV — заданный ROI × число турниров; в режиме отклонения от EV это ноль."},
  "oceanReport.aggregateWorst": {"en":"Worst result at each checkpoint","ru":"Худший результат в каждой точке"},
  "oceanReport.aggregateBest": {"en":"Best result at each checkpoint","ru":"Лучший результат в каждой точке"},
  "oceanReport.aggregateProfit": {"en":"Profit, BI","ru":"Профит, BI"},
  "oceanReport.aggregateEv": {"en":"Deviation from EV, BI","ru":"Отклонение от EV, BI"},
  "oceanReport.aggregateView": {"en":"Chart measure","ru":"Показатель графика"},
  "oceanReport.aggregateShowWorst": {"en":"Worst runs","ru":"Худшие раны"},
  "oceanReport.aggregateShowBest": {"en":"Best runs","ru":"Лучшие раны"},
  "oceanReport.aggregateShowEV": {"en":"EV","ru":"EV"},
  "oceanReport.aggregateSelect": {"en":"Choose a checkpoint on the chart or with the slider.","ru":"Выбери точку дистанции на графике или ползунком."},
  "oceanReport.aggregateWorstValue": {"en":"Worst","ru":"Худший"},
  "oceanReport.aggregateBestValue": {"en":"Best","ru":"Лучший"},
  "oceanReport.chartGrid": {"en":"{points} thresholds · {step} BI spacing","ru":"Точек: {points} · шаг {step} BI"},
  "oceanReport.chartSharedGrid": {"en":"One grid for every format: 0 to {max} BI, the first round number above the deepest career among them. No tail is cut.","ru":"Сетка общая для всех форматов: от 0 до {max} BI — первое круглое число выше самой глубокой дистанции среди них. Хвост не обрезан."},
  "oceanReport.chartInteract": {"en":"Choose a threshold on the chart or with the slider.","ru":"Выбери порог на графике или ползунком."},
  "oceanReport.chartMC": {"en":"95% Monte Carlo interval","ru":"95% интервал Монте-Карло"},
  "oceanReport.chartCount": {"en":"{count} of {samples} careers","ru":"{count} из {samples} дистанций"},
  "oceanReport.chartDenseNote": {"en":"Each point is the observed share of simulations. Lines join those points without smoothing.","ru":"В каждой точке — фактическая доля симуляций. Линии соединяют эти точки без сглаживания."},
  "oceanReport.advanced": {"en":"Calculation settings","ru":"Настройки расчёта"},
  "oceanReport.advancedNote": {"en":"More simulated careers reduce sampling noise. Keep the seed to reproduce a scenario.","ru":"Больше симулированных дистанций — меньше случайный шум. Сохрани сид, чтобы повторить сценарий."},
  "oceanReport.settingsShort": {"en":"Scenario","ru":"Сценарий"},
  "oceanReport.chartsShort": {"en":"Risk curves","ru":"Графики риска"},
  "oceanReport.quickDistance": {"en":"Distance presets","ru":"Быстрый выбор дистанции"},
  "oceanReport.scrollTable": {"en":"Swipe the table sideways to see all columns →","ru":"Листай таблицу вбок, чтобы увидеть все столбцы →"},
  "oceanReport.peakShort": {"en":"Below the peak","ru":"Ниже пика"},
  "oceanReport.depthCompact": {"en":"Downswing depth, BI","ru":"Глубина стрика, BI"},
  "oceanReport.durationCompact": {"en":"Streak length, tournaments","ru":"Длина стрика, турниров"},
  "oceanReport.fromPeak": {"en":"From peak","ru":"От пика"},
  "oceanReport.maximumNote": {"en":"Each career’s maximum: median and 95% threshold.","ru":"Максимум за каждую дистанцию: медиана и порог 95%."},
  "oceanReport.censorCompact": {"en":"Longest spell per career. Below the peak, an unfinished spell may run longer; below EV the 95% threshold is ≈ the whole distance, so compare medians.","ru":"Самый длинный период за дистанцию. Ниже пика незавершённый период может быть дольше; ниже EV порог 95% ≈ вся дистанция, сравнивай медианы."},
  "oceanReport.relativeCompact": {"en":"95% threshold: Ocean / format, rounded to 0.1. Above 1× means deeper Ocean downswings.","ru":"Порог 95%: Ocean / формат, округлено до 0,1. Выше 1× — стрик Ocean глубже."},
  "oceanReport.tableGuide": {"en":"How to read the tables","ru":"Как читать таблицы"},
  "oceanReport.evShort": {"en":"Below EV","ru":"Ниже EV"},
  "oceanReport.p50Label": {"en":"Median","ru":"Медиана"},
  "oceanReport.p95Label": {"en":"95% threshold","ru":"Порог 95%"},
  "oceanReport.p95Note": {"en":"Drawdown and EV shortfall: about 95% of simulated careers stay within the P95 values; larger losses are possible. For time below EV the card shows the median: the P95 of that spell is almost always close to the whole distance, in every format.","ru":"Просадка и отставание от EV: примерно 95% симулированных дистанций укладываются в P95, потери могут быть больше. Для периода ниже EV показана медиана: его P95 почти у любого формата около всей дистанции."},
  "oceanReport.summaryDD": {"en":"Drawdown from peak · P95","ru":"Просадка от пика · P95"},
  "oceanReport.summaryEV": {"en":"Largest EV shortfall · P95","ru":"Отставание от EV · P95"},
  "oceanReport.summaryTime": {"en":"Longest spell below EV · median","ru":"Самый долгий период ниже EV · медиана"},
  "oceanReport.summaryTimeOf": {"en":"of {distance} tournaments","ru":"из {distance} турниров"},
  "oceanReport.summaryMedian": {"en":"Median: {value}","ru":"Медиана: {value}"},
  "oceanReport.summaryRatios": {"en":"Ocean vs other formats · P95 ratio","ru":"Ocean против других форматов · отношение P95"},
  "oceanReport.summaryRatiosNote": {"en":"Ocean’s 95% threshold divided by the format’s. Above 1× means a deeper Ocean downswing, below 1× a shallower one. Rounded to 0.1: the second digit is Monte Carlo noise.","ru":"Порог 95% Ocean делится на порог формата. Выше 1× — у Ocean глубже, ниже 1× — мельче. Округлено до 0,1: второй знак — шум Монте-Карло."},
  "oceanReport.summaryDistanceNote": {"en":"The ratios depend on the distance: on a long one rare jackpots weigh more and Ocean gets deeper relative to PKO. Rerun the scenario at a longer distance to see by how much.","ru":"Отношения зависят от дистанции: на длинной редкие джекпоты весят больше, и Ocean относительно PKO становится глубже. Насколько — видно, если пересчитать сценарий на более длинной дистанции."},
  "oceanReport.fullDistance": {"en":"≈ full distance","ru":"≈ вся дистанция"},
  "oceanReport.fullDistanceHint": {"en":"P95 = {value} of {distance} tournaments","ru":"P95 = {value} из {distance} турниров"},
  "oceanReport.resultDone": {"en":"Comparison complete","ru":"Сравнение готово"},
  "oceanReport.resultRunning": {"en":"Comparison in progress","ru":"Сравнение считается"},
  "oceanReport.resultPartial": {"en":"Comparison incomplete","ru":"Сравнение не завершено"},
  "oceanReport.resultMeta": {"en":"AFS {field} · ROI {roi} · {distance} tournaments","ru":"AFS {field} · ROI {roi} · {distance} турниров"},
  "oceanReport.resultDetails": {"en":"Calculation parameters","ru":"Параметры расчёта"},
  "oceanReport.currentFormat": {"en":"{format} · {progress}% complete","ru":"{format} · готово {progress}%"},
  "oceanReport.recalculate": {"en":"Recalculate","ru":"Пересчитать"},
  "oceanReport.changeSettings": {"en":"Change scenario ↑","ru":"Изменить сценарий ↑"},
  "oceanReport.moreMetrics": {"en":"Recovery and other streak metrics","ru":"Восстановление и другие показатели стрика"},
  "oceanReport.methodOpen": {"en":"How the comparison is calculated","ru":"Как рассчитано сравнение"},
  "oceanReport.modelMechanicalDesc": {"en":"Build your own schedule and simulate results","ru":"Собери расписание и смоделируй результат"},
  "oceanReport.modelOceanDesc": {"en":"Compare downswing depth, duration and EV shortfalls","ru":"Сравни глубину стриков, их длину и отставание от EV"},
  "oceanReport.noDrawdown": {"en":"No drawdown","ru":"Без просадки"},
  "oceanReport.methodParameters": {"en":"Finish model: power-law, calibrated separately for each format to the shared target ROI. PKO plays each knockout on the elimination tree, heat 0. Mystery uses the log-variance in the calculated scenario. The exact payout profile and funded pool shares are listed below.","ru":"Модель финишей: power-law, отдельно калиброванная для каждого формата под общий целевой ROI. PKO разыгрывает каждый нокаут по дереву выбываний, heat 0. В Mystery используется лог-дисперсия из рассчитанного сценария. Точный профиль выплат и доли фондов указаны ниже."},
  "oceanReport.payoutGG": {"en":"GG MTT · mtt-gg","ru":"GG MTT · mtt-gg"},
  "oceanReport.payoutGGFreeze": {"en":"GG freezeout · mtt-gg-freeze","ru":"GG фризаут · mtt-gg-freeze"},
  "oceanReport.payoutKO": {"en":"GG bounty · mtt-gg-bounty","ru":"GG bounty · mtt-gg-bounty"},
  "oceanReport.payoutMystery": {"en":"GG mystery · mtt-gg-mystery","ru":"GG mystery · mtt-gg-mystery"},
  "oceanReport.largeRun": {"en":"A long distance takes longer to calculate. You can stop at any time.","ru":"Большая дистанция считается дольше. Расчёт можно остановить."},
  "oceanReport.cancelledEmpty": {"en":"Calculation stopped before the first format finished. Reduce the distance or sample count and calculate again.","ru":"Расчёт остановлен до завершения первого формата. Уменьши дистанцию или число симуляций и запусти снова."},
  "oceanReport.snapshotMystery": {"en":"Mystery bounty log-variance: {value}.","ru":"Лог-дисперсия mystery-баунти: {value}."},
  "oceanReport.selectedCheckpoints": {"en":"Selected checkpoints: P5 of profit minus EV, BI","ru":"Выбранные точки: P5 разницы профита и EV, BI"},
  "oceanReport.mysterySpread": {"en":"Mystery bounty log-variance","ru":"Лог-дисперсия mystery-баунти"},
  "oceanReport.mysterySpreadNote": {"en":"This controls the spread of mystery bounty amounts; 2 is the comparison default. It is not a jackpot probability. It is an assumption, not calibrated to data. Mystery results depend on it: at 1,000 players σ per tournament more than doubles across the 0–4 range (about 4.9 to 11.5 BI at +10% ROI), in larger fields the effect fades (about 1.6× at 10,000 players, 1.1× at 100,000), and the order of Ocean and Mystery by streak length can change.","ru":"Задаёт разброс сумм mystery-баунти; 2 — значение по умолчанию. Это не вероятность джекпота. Это допущение, а не калибровка по данным. Результаты Mystery от него зависят: при поле 1 000 игроков σ одного турнира между значениями 0 и 4 меняется больше чем вдвое (примерно с 4,9 до 11,5 BI при ROI +10%), в больших полях эффект слабеет (около 1,6× при 10 000 игроков, 1,1× при 100 000), и порядок Ocean и Mystery по длине стриков может смениться."},
  "oceanReport.recoveryNote": {"en":"“Not recovered” refers to the deepest drawdown in each career: after its trough, profit has not got back to the old peak by the end. The denominator is all simulated careers. This differs from simply finishing below the latest peak.","ru":"«Не восстановлена» относится к самой глубокой просадке каждой дистанции: после её дна профит до конца дистанции так и не вернулся к прежнему пику. Знаменатель — все симулированные дистанции. Это отличается от простого финиша ниже последнего пика."},
  "oceanReport.recoveryTime": {"en":"Recovery time among recovered careers only","ru":"Время восстановления только среди отбившихся дистанций"},
  "oceanReport.recoveryTimeNote": {"en":"From the trough of the deepest drawdown to the first entry at which profit is back at the old peak or above. Excluding unfinished recoveries makes this a conditional statistic; it is not the expected waiting time for a player currently in a downswing.","ru":"От дна самой глубокой просадки до первого турнира, после которого профит снова вышел на прежний пик. Незавершённые восстановления исключены, поэтому показатель условный: это не ожидаемый срок для игрока, который сейчас в даунстрике."},
  "oceanReport.recoveredCount": {"en":"Recovered / all careers","ru":"Отбились / все дистанции"},
  "oceanReport.losingEntries": {"en":"Longest run of losing tournaments, P95","ru":"Серия минусовых турниров, P95"},
  "oceanReport.timeBelow": {"en":"Median fraction of tournaments below EV","ru":"Медианная доля турниров ниже EV"},
  "oceanReport.timeBelowNote": {"en":"A losing tournament has negative net profit including bounties. A non-losing tournament ends that sequence, even if the career remains below EV. The fraction below EV counts tournament endpoints, not clock time; re-entries count separately.","ru":"Минусовой турнир — отрицательный чистый профит с учётом баунти. Неотрицательный результат завершает серию, даже если дистанция осталась ниже EV. Доля ниже EV считается по итогам турниров, не по часам; реэнтри учитываются отдельно."},
  "oceanReport.cashPool": {"en":"Prize pool / full ticket","ru":"Призовой фонд / полный билет"},
  "oceanReport.itm": {"en":"Model ITM","ru":"ITM модели"},
  "oceanReport.sigmaBound": {"en":"Ocean σ is shown as an analytic lower–upper bound. It is not a 95% confidence interval. The bound handles the full rare multiplier tail without pretending a short sample estimates its second moment precisely. Realised σ and ROI of Ocean over thousands of simulated careers are statistically unstable because of that tail; the bound is analytic, not a confidence interval for them.","ru":"σ Ocean показана как аналитическая нижняя–верхняя граница. Это не 95% доверительный интервал. Граница учитывает редкий хвост множителей, не выдавая короткую выборку за точную оценку второго момента. Реализованные σ и ROI Ocean на тысячах симулированных дистанций из-за этого хвоста статистически нестабильны; вилка — аналитические границы, а не доверительный интервал для них."},
  "oceanReport.payout": {"en":"Payout profile","ru":"Профиль выплат"},
  "oceanReport.cashMean": {"en":"Mean regular prizes, BI","ru":"Средние обычные призы, BI"},
  "oceanReport.bountyMean": {"en":"Mean bounties, BI","ru":"Средние баунти, BI"},
  "oceanReport.varianceCash": {"en":"Prize variance, BI²","ru":"Дисперсия призов, BI²"},
  "oceanReport.varianceBounty": {"en":"Bounty variance, BI²","ru":"Дисперсия баунти, BI²"},
  "oceanReport.covariance": {"en":"2 × prize–bounty covariance, BI²","ru":"2 × ковариация призов и баунти, BI²"},
  "oceanReport.varianceNote": {"en":"Total variance equals prize variance plus bounty variance plus twice their covariance. Pool percentages are funded shares, while mean returns depend on the calibrated player model. They are not interchangeable.","ru":"Общая дисперсия равна дисперсии призов плюс дисперсии баунти плюс удвоенной ковариации. Доли фондов — распределение билета, а средние выплаты зависят от калиброванной модели игрока. Это разные величины."},
  "oceanReport.wheelTitle": {"en":"What multiplier cutoffs actually remove","ru":"Что именно убирают отсечения множителей"},
  "oceanReport.wheelIntro": {"en":"This exact table describes one ordinary Ocean wheel spin at a fixed head size. A cap replaces multiplier M with min(M, cap); no probability is removed or redistributed. It isolates the wheel’s tail, not the entire tournament.","ru":"Это точная таблица одного обычного спина Ocean при фиксированном размере головы. Отсечение заменяет множитель M на min(M, порог); вероятности не удаляются и не перераспределяются. Здесь выделен хвост колеса, а не всего турнира."},
  "oceanReport.wheelCap": {"en":"Multiplier cap","ru":"Порог множителя"},
  "oceanReport.wheelAbove": {"en":"Chance above cap","ru":"Шанс выше порога"},
  "oceanReport.wheelMean": {"en":"Mean multiplier after cap","ru":"Средний множитель после отсечения"},
  "oceanReport.wheelEV": {"en":"Wheel EV removed","ru":"Убрано EV колеса"},
  "oceanReport.wheelVar": {"en":"Multiplier variance after cap","ru":"Дисперсия множителя после отсечения"},
  "oceanReport.wheelBoundary": {"en":"The removed fraction is a share of this wheel’s EV, not of a player’s ROI. Ocean also has inherited heads, different legendary wheels and a final champion spin. Tournament-level “without jackpots” streaks require a fresh simulation with a precise cutoff rule and an explicit decision about preserving or reducing ROI.","ru":"Убранная доля относится к EV этого колеса, не к ROI игрока. В Ocean есть наследование голов, другие легендарные колёса и финальный спин чемпиона. Для турнирных стриков «без джекпотов» нужна отдельная симуляция с точным правилом отсечения и явным решением, сохраняется ли ROI."},
  "oceanReport.noCap": {"en":"No cap","ru":"Без отсечения"},
  "oceanReport.rules": {"en":"Published Ocean rules and multiplier tables","ru":"Опубликованные правила Ocean и таблицы множителей"},
  "oceanReport.diagnosticOpen": {"en":"Show variance decomposition","ru":"Показать разложение дисперсии"},
  "oceanReport.title": {"en":"Ocean KO vs other MTTs","ru":"Ocean KO и другие МТТ"},
  "oceanReport.intro": {"en":"Compare downswing depth, time below EV and the chance of finishing down.","ru":"Сравни глубину стриков, время под EV и шанс закончить дистанцию в минусе."},
  "oceanReport.modelScope": {"en":"The streak comparison uses mechanical simulations. Observed Space KO data appear separately below: they constrain the scale of dispersion but do not identify Ocean streaks.","ru":"Стрики сравниваются механической симуляцией. Реальные данные Space KO показаны отдельно ниже: они помогают оценить масштаб разброса, но не определяют стрики Ocean."},
  "oceanReport.jumpResults": {"en":"Streak comparison","ru":"Сравнение стриков"},
  "oceanReport.jumpEvidence": {"en":"Space data","ru":"Данные Space"},
  "oceanReport.jumpMethod": {"en":"How to read this report","ru":"Как читать репорт"},
  "oceanReport.settings": {"en":"Your scenario","ru":"Твой сценарий"},
  "oceanReport.settingsNote": {"en":"Same AFS, ROI and distance for all MTTs. 1 BI includes rake; each re-entry adds one tournament to the distance.","ru":"Общие AFS, ROI и дистанция для всех МТТ. 1 BI — вход с рейком; каждый реэнтри добавляет один турнир к дистанции."},
  "oceanReport.ticket": {"en":"Full ticket","ru":"Полный билет"},
  "oceanReport.field": {"en":"AFS","ru":"AFS"},
  "oceanReport.roi": {"en":"Target ROI, %","ru":"Целевой ROI, %"},
  "oceanReport.distance": {"en":"Distance, tournaments","ru":"Дистанция, турниров"},
  "oceanReport.samples": {"en":"Simulated careers per format","ru":"Симулированных дистанций на формат"},
  "oceanReport.seed": {"en":"Reproducibility seed","ru":"Сид для воспроизведения"},
  "oceanReport.run": {"en":"Calculate all formats","ru":"Рассчитать все форматы"},
  "oceanReport.cancel": {"en":"Stop calculation","ru":"Остановить расчёт"},
  "oceanReport.running": {"en":"Calculating: {done} of {total} formats complete","ru":"Расчёт: готовы {done} из {total} форматов"},
  "oceanReport.invalid": {"en":"Check the highlighted fields before calculating.","ru":"Проверь выделенные поля перед расчётом."},
  "oceanReport.invalidDetail": {"en":"Use whole numbers for AFS, distance, sample count and seed. Supported ranges are shown under each field.","ru":"AFS, дистанция, число симуляций и сид должны быть целыми. Допустимые значения указаны под полями."},
  "oceanReport.range": {"en":"From {min} to {max}","ru":"От {min} до {max}"},
  "oceanReport.idle": {"en":"Set your distance and calculate the comparison. Results will show the most severe drawdown reached anywhere within each simulated career, not just the final result.","ru":"Задай дистанцию и запусти сравнение. Результаты покажут самую глубокую просадку в любой момент каждой симулированной дистанции, а не только её итог."},
  "oceanReport.stopped": {"en":"The calculation is incomplete. Completed formats are shown below; conclusions across all formats require a complete run.","ru":"Расчёт не завершён. Ниже — готовые форматы; для выводов по всем форматам нужен полный прогон."},
  "oceanReport.stale": {"en":"Settings have changed. All numbers below still refer to the completed scenario. Calculate again to apply the new settings.","ru":"Настройки изменены. Все числа ниже относятся к рассчитанному сценарию. Запусти расчёт снова, чтобы применить новые значения."},
  "oceanReport.snapshot": {"en":"Scenario parameters: ticket {ticket}; AFS {field}; ROI {roi}; {distance} tournaments; {samples} careers per format; seed {seed}.","ru":"Параметры сценария: билет {ticket}; AFS {field}; ROI {roi}; {distance} турниров; {samples} дистанций на формат; сид {seed}."},
  "oceanReport.error": {"en":"The comparison could not finish. Try a shorter distance or fewer simulated careers, then calculate again.","ru":"Сравнение не завершилось. Попробуй меньшую дистанцию или меньше симуляций и запусти расчёт снова."},
  "oceanReport.errorDetails": {"en":"Calculation details","ru":"Подробности ошибки"},
  "oceanReport.verdict": {"en":"Ocean KO on this distance","ru":"Ocean KO на этой дистанции"},
  "oceanReport.verdictDepth": {"en":"About half the simulated careers reached a drawdown of at least {median} BI from a previous peak. The P95 threshold is {p95} BI.","ru":"Примерно половина симулированных дистанций дошла до просадки не меньше {median} BI от прежнего пика. Порог P95 — {p95} BI."},
  "oceanReport.verdictEV": {"en":"The median worst gap below EV is {median} BI; its P95 threshold is {p95} BI. This can happen even in a profitable career.","ru":"Медиана максимального отставания от EV — {median} BI; порог P95 — {p95} BI. Это бывает и на прибыльной дистанции."},
  "oceanReport.verdictTime": {"en":"P95 of the longest spell below the previous peak is {peak} tournaments. Below EV the median longest spell is {ev} tournaments; its P95 is almost always about the whole distance. Unfinished spells count up to the end of the distance.","ru":"P95 максимальной длины периода ниже пика — {peak} турниров. Медиана максимального периода ниже EV — {ev} турниров; его P95 почти всегда около всей дистанции. Незаконченные периоды считаются до конца дистанции."},
  "oceanReport.comparison": {"en":"How deep can the downswing go?","ru":"Насколько глубоким может быть стрик?"},
  "oceanReport.comparisonNote": {"en":"Deepest point of each career, in BI. Half reach the median depth; about 95% stay within the second threshold.","ru":"Самая глубокая точка за дистанцию, в BI. Половина ранов доходит до медианы; примерно 95% укладываются во второй порог."},
  "oceanReport.format": {"en":"Format","ru":"Формат"},
  "oceanReport.freezeout": {"en":"Freezeout","ru":"Фризаут"},
  "oceanReport.pko": {"en":"PKO","ru":"PKO"},
  "oceanReport.mystery": {"en":"Mystery Bounty","ru":"Mystery Bounty"},
  "oceanReport.ocean": {"en":"Ocean KO","ru":"Ocean KO"},
  "oceanReport.maxDD": {"en":"Maximum drawdown from peak, BI","ru":"Максимальная просадка от пика, BI"},
  "oceanReport.maxEV": {"en":"Maximum gap below EV, BI","ru":"Максимальное отставание от EV, BI"},
  "oceanReport.median": {"en":"P50","ru":"P50"},
  "oceanReport.tail": {"en":"P95","ru":"P95"},
  "oceanReport.duration": {"en":"How long can it last?","ru":"Как долго это может длиться?"},
  "oceanReport.durationNote": {"en":"Consecutive tournaments below a previous peak or below EV. Returning to the level ends the streak.","ru":"Сколько турниров подряд профит остаётся ниже пика или EV. Возврат к уровню завершает стрик."},
  "oceanReport.underwater": {"en":"Longest spell below peak, tournaments","ru":"Самый долгий период ниже пика, турниров"},
  "oceanReport.underEV": {"en":"Longest spell below EV, tournaments","ru":"Самый долгий период ниже EV, турниров"},
  "oceanReport.censor": {"en":"An unfinished spell is measured only up to the end of the distance, which is not a recovery date. Below the peak, a longer distance can stretch it. Below EV, the 95% threshold is almost always about the whole distance in every format, because profit tends to stay on one side of EV for most of a career. It stays near the whole distance at any horizon, so compare medians.","ru":"Незавершённый период измерен только до конца дистанции — это не срок, к которому ты отобьёшься. Ниже пика на более длинной дистанции он может вырасти. Ниже EV порог 95% почти у любого формата около всей дистанции: профит большую часть пути держится по одну сторону от EV. При любом горизонте он остаётся около всей дистанции — сравнивай медианы."},
  "oceanReport.probabilities": {"en":"Risk at the finish","ru":"Риск на финише"},
  "oceanReport.loss": {"en":"Losing finish","ru":"В минусе"},
  "oceanReport.belowEV": {"en":"Below EV","ru":"Ниже EV"},
  "oceanReport.unrecovered": {"en":"Drawdown not recovered","ru":"Просадка не отбита"},
  "oceanReport.interval": {"en":"95% Monte Carlo interval","ru":"95% интервал Монте-Карло"},
  "oceanReport.probabilityNote": {"en":"Intervals use Wilson’s method for the sampled careers. They describe simulation noise only. They do not cover uncertain ROI, model assumptions or changes in the real games.","ru":"Интервалы посчитаны методом Уилсона по симулированным дистанциям. Это только шум Монте-Карло: они не учитывают неизвестный ROI, допущения модели и изменения реальной игры."},
  "oceanReport.belowEVNote": {"en":"Finishing below EV is not the same as losing money. With a positively skewed payout distribution, more than half of careers can finish below the mean while the mean ROI stays positive.","ru":"Закончить ниже EV — не то же самое, что проиграть деньги. При распределении с редкими крупными выплатами ниже среднего может оказаться больше половины дистанций, хотя средний ROI положительный."},
  "oceanReport.relative": {"en":"How much deeper is Ocean?","ru":"Насколько глубже стрики Ocean?"},
  "oceanReport.relativeNote": {"en":"Ocean’s 95% threshold divided by each format’s threshold. Above 1× means a deeper Ocean downswing.","ru":"Порог 95% Ocean делится на порог другого формата. Выше 1× — просадка Ocean глубже."},
  "oceanReport.ratioDD": {"en":"Drawdown ratio","ru":"Просадка от пика"},
  "oceanReport.ratioEV": {"en":"EV gap ratio","ru":"Отставание от EV"},
  "oceanReport.ratioExplain": {"en":"1× means equal depth; 1.5× means Ocean’s threshold is 50% deeper. A ratio below 1× means Ocean’s threshold is shallower.","ru":"1× означает одинаковую глубину; 1,5× — порог Ocean на 50% глубже. Значение меньше 1× — порог Ocean меньше."},
  "oceanReport.survivalDD": {"en":"Probability of reaching a drawdown","ru":"Вероятность дойти до просадки"},
  "oceanReport.survivalEV": {"en":"Probability of reaching a gap below EV","ru":"Вероятность отстать от EV"},
  "oceanReport.survivalNote": {"en":"At each threshold: the share of careers that touched or exceeded it at any time. The right-hand tail can be noisy, especially with few simulated careers.","ru":"На каждом пороге — доля дистанций, где он был достигнут или превышен хотя бы раз. Правый хвост может быть шумным, особенно при небольшом числе симуляций."},
  "oceanReport.threshold": {"en":"Threshold, BI","ru":"Порог, BI"},
  "oceanReport.probability": {"en":"Probability","ru":"Вероятность"},
  "oceanReport.chartData": {"en":"View chart values","ru":"Посмотреть значения графика"},
  "oceanReport.trajectory": {"en":"The lower side of the result distribution","ru":"Нижняя часть распределения результатов"},
  "oceanReport.trajectoryNote": {"en":"About 5% of runs are below their format’s line at each checkpoint. A line combines different runs; it is not a boundary for an entire career.","ru":"В каждой точке ниже линии своего формата остаётся около 5% ранов. Линия объединяет разные раны, а не задаёт границу для всей дистанции."},
  "oceanReport.entry": {"en":"Tournament","ru":"Турнир"},
  "oceanReport.evGap": {"en":"Profit minus EV, BI","ru":"Профит минус EV, BI"},
  "oceanReport.evidenceTitle": {"en":"What the observed Space KO data can tell us","ru":"Что дают реальные данные Space KO"},
  "oceanReport.evidenceIntro": {"en":"The public anchor contains {entries} tournaments counting re-entries, grouped into {events} unique player–tournament events, with AFS 1,000–1,499. It preserves regular prizes, bounties, their relationship and repeated entries by a player in the same tournament.","ru":"В публичной основе {entries} турниров с учётом реэнтри, объединённых в {events} уникальных событий «игрок — турнир», при AFS 1000–1499. Сохранены обычные призы, баунти, их связь и повторные входы игрока в один турнир."},
  "oceanReport.evidenceBoundary": {"en":"These aggregates do not contain a chronological career for each player. Matching a dispersion coefficient does not validate maximum drawdown, time underwater or the probability of a losing career. The streak tables above remain a mechanical model.","ru":"В этих агрегатах нет последовательности турниров каждого игрока. Совпадение коэффициента разброса не проверяет максимальную просадку, длину стрика или вероятность минусовой дистанции. Таблицы стриков выше остаются механической моделью."},
  "oceanReport.evidenceCaps": {"en":"The 25 BI and 100 BI controls below cap total bounty per historical tournament event. They are not “remove jackpots from the Ocean simulation”, and their σ must not be used to manufacture Ocean streak probabilities.","ru":"Пороги 25 BI и 100 BI ниже ограничивают сумму баунти за исторический турнир. Это не «удалить джекпоты из симуляции Ocean»; из такого σ нельзя честно получить вероятности стриков Ocean."},
  "oceanReport.evidenceOpen": {"en":"Explore the empirical Space → Ocean comparison","ru":"Открыть эмпирическое сравнение Space → Ocean"},
  "oceanReport.method": {"en":"Calculation method and assumptions","ru":"Метод расчёта и допущения"},
  "oceanReport.methodEngine": {"en":"All formats use the same simulation. Distance is counted in tournaments, with each re-entry counted separately. Each result is modeled independently. Drawdown depth and streak length are measured after every result, not estimated from sparse chart checkpoints.","ru":"Все форматы считаются одной симуляцией. Дистанция указана в турнирах, каждый реэнтри считается отдельно. Результаты моделируются независимо. Просадки и длины стриков измеряются после каждого результата, а не оцениваются по редким точкам графика."},
  "oceanReport.methodEV": {"en":"EV is the model’s expected cumulative net profit after costs. The EV gap is max(0, EV(t) − profit(t)); drawdown is the fall from the running profit high, including the initial zero balance.","ru":"EV — ожидаемый моделью накопленный чистый профит после затрат. Отставание от EV: max(0, EV(t) − профит(t)); просадка от пика — падение от максимального профита к текущему моменту, включая начальный ноль."},
  "oceanReport.methodROI": {"en":"The target ROI is shared. The engine calibrates its finish/payout model to that target; actual compiled EV is shown below. This controls the mean for comparison but does not imply equal real-world skill or achievable ROI across formats.","ru":"Целевой ROI общий. Движок калибрует под него модель финишей и выплат; фактический EV расчётной модели показан ниже. Это уравнивает среднее для сравнения, но не означает одинаковый скилл или достижимый ROI во всех форматах."},
  "oceanReport.methodSeed": {"en":"The same seed and settings reproduce the result. One seed is shared by all formats: with equal fields they draw the same random numbers, so careers in different formats are positively correlated. The Monte Carlo intervals are computed for each format separately, not for the differences between formats: do not judge a difference from two separate intervals.","ru":"Одинаковые сид и настройки воспроизводят результат. Сид общий для всех форматов: при равном поле они берут одни и те же случайные числа, поэтому дистанции разных форматов положительно связаны. Интервалы Монте-Карло посчитаны для каждого формата отдельно, а не для разниц между форматами: по двум отдельным интервалам разницу не оценить."},
  "oceanReport.methodLimit": {"en":"The model holds ROI, AFS and playing conditions fixed. It does not infer tilt, bankroll-driven stake changes, shared tournament shocks, correlation between simultaneous tournaments or long-term changes in skill. Those effects can lengthen real downswings.","ru":"Модель фиксирует ROI, AFS и условия игры. Она не выводит из данных тильт, смену лимитов по банкроллу, общие турнирные шоки, связь одновременных турниров или изменение скилла. Эти эффекты могут удлинять реальные стрики."},
  "oceanReport.methodTail": {"en":"Rare jackpots can make σ and sampled means converge slowly. A sample with no extreme jackpot is not evidence that the event is impossible. More careers reduce Monte Carlo error, not uncertainty in the game model.","ru":"Из-за редких джекпотов σ и выборочное среднее могут сходиться медленно. Отсутствие крупного джекпота в выборке не означает, что он невозможен. Больше симуляций уменьшает шум Монте-Карло, но не неопределённость игровой модели."},
  "oceanReport.mechanics": {"en":"What differs between the formats","ru":"Что различается между форматами"},
  "oceanReport.mechanicsFreeze": {"en":"All returns come from finishing positions. The model has no bounty cash flow before elimination.","ru":"Все выплаты связаны с местом финиша. В модели нет промежуточного дохода от баунти."},
  "oceanReport.mechanicsPKO": {"en":"Ordinary prizes and progressive bounties share the ticket. The engine links bounty opportunity to finishing position and models variation around that relationship.","ru":"Билет делится между обычными призами и прогрессивными баунти. Движок связывает возможность получить баунти с местом финиша и моделирует разброс вокруг этой связи."},
  "oceanReport.mechanicsMystery": {"en":"Bounty amounts are random. The configured bounty distribution, its timing and knockout opportunities all affect the path, not only the total bounty budget.","ru":"Размер баунти случаен. На траекторию влияют распределение баунти, момент их появления и возможности получить KO, а не только общий бюджет нокаутов."},
  "oceanReport.mechanicsOcean": {"en":"Ocean uses its head-dependent multiplier tables, inheritance of growing heads and the winner’s final spin. The simulated knockout tree is a mechanical assumption, not a fitted poker strategy. Ticket size can change which head thresholds are reached.","ru":"Ocean использует таблицы множителей по размеру головы, наследование растущих голов и финальный спин победителя. Дерево нокаутов — механическое допущение, не подогнанная покерная стратегия. Размер билета меняет достижимость порогов головы."},
  "oceanReport.jackpotTitle": {"en":"Why jackpots matter even when you never hit one","ru":"Почему джекпоты важны, даже если ты их не ловишь"},
  "oceanReport.jackpotText": {"en":"A rare large payout contributes to the mean EV of every tournament. A career without it can spend a long time below that mean. This is a reason to inspect the lower tail and time below EV directly; σ alone mixes upside and downside and cannot answer the streak question.","ru":"Редкая крупная выплата вносит вклад в средний EV каждого турнира. Дистанция без неё может долго идти ниже этого среднего. Поэтому нужно смотреть нижний хвост и время под EV напрямую: σ смешивает верхние и нижние отклонения и сама по себе не отвечает на вопрос о стрике."},
  "oceanReport.jackpotBoundary": {"en":"This report keeps the full mechanical payout model. It does not assign a measured “jackpot share of ROI” from capped empirical moments or quietly renormalize ROI after removing large wins.","ru":"Здесь сохраняется полная механическая модель выплат. Репорт не приписывает джекпотам измеренную «долю ROI» по ограниченным эмпирическим моментам и не перенормирует ROI после удаления крупных выигрышей."},
  "oceanReport.rowParameters": {"en":"Parameters and supporting diagnostics","ru":"Параметры и вспомогательные показатели"},
  "oceanReport.rowParametersNote": {"en":"σ is a supporting dispersion diagnostic, not the downswing ranking. Realized sample ROI can deviate from the calibrated model ROI, especially in formats with a long jackpot tail.","ru":"σ — вспомогательный показатель разброса, не рейтинг стриков. ROI симуляций может отличаться от ROI калиброванной модели, особенно у форматов с длинным джекпотным хвостом."},
  "oceanReport.compiledROI": {"en":"Model ROI","ru":"ROI модели"},
  "oceanReport.sampleROI": {"en":"Sample ROI","ru":"ROI симуляций"},
  "oceanReport.sigma": {"en":"Model σ per tournament, BI","ru":"Модельная σ на турнир, BI"},
  "oceanReport.rake": {"en":"Rake / full ticket","ru":"Рейк / полный билет"},
  "oceanReport.bountyShare": {"en":"Bounty / full ticket","ru":"Баунти / полный билет"},
  "oceanReport.expected": {"en":"Expected net profit, BI","ru":"Ожидаемый профит, BI"},
  "oceanReport.samplesDone": {"en":"Careers","ru":"Дистанций"},
  "oceanReport.glossary": {"en":"Definitions and common traps","ru":"Определения и частые ошибки"},
  "oceanReport.faqDD": {"en":"Can I be below my peak but above EV?","ru":"Можно быть ниже пика, но выше EV?"},
  "oceanReport.faqDDAnswer": {"en":"Yes. After a large win, a player can give some profit back while remaining ahead of EV. Drawdown answers “how much have I given back?”; the EV gap answers “how far am I behind expectation?” Neither replaces the other.","ru":"Да. После крупного заноса можно отдать часть профита и всё ещё идти выше EV. Просадка отвечает «сколько отдал от максимума», отставание от EV — «насколько недобрал к ожиданию». Одно не заменяет другое."},
  "oceanReport.faq95": {"en":"Does P95 mean a safe bankroll?","ru":"P95 — это безопасный банкролл?"},
  "oceanReport.faq95Answer": {"en":"No. P95 is the 95th percentile of the simulation, not a safety guarantee. Ties and horizon-censored durations can leave fewer than 5% strictly above it. Bankroll risk also depends on reserves, stake changes, withdrawals and play beyond this horizon.","ru":"Нет. P95 — 95-й процентиль симуляции, а не гарантия безопасности. При совпадениях и ограниченной горизонтом длине стриков строго выше порога может оказаться меньше 5%. Риск банкролла зависит также от запаса, смены лимитов, выводов и игры после выбранной дистанции."},
  "oceanReport.faqLoss": {"en":"Is a losing streak a sequence of tournaments without ITM?","ru":"Стрик — это серия турниров без ITM?"},
  "oceanReport.faqLossAnswer": {"en":"Not here. Bounties can make a tournament profitable without ITM, and a cash can still fail to restore a previous peak. The report follows net profit and EV after each tournament, counting re-entries separately. ITM droughts are a different metric.","ru":"Здесь — нет. Баунти могут сделать турнир прибыльным без ITM, а попадание в деньги не обязано вернуть прежний пик. Репорт отслеживает чистый профит и EV после каждого турнира, считая реэнтри отдельно. Серия без ITM — другая метрика."},
  "oceanReport.faqSpace": {"en":"Why is there no empirical Space row in the streak ranking?","ru":"Почему в рейтинге стриков нет эмпирической строки Space?"},
  "oceanReport.faqSpaceAnswer": {"en":"The available public data are joint moments of player–tournament results, not complete chronological careers. Many different path distributions can have the same mean and variance. Inventing paths from those moments would create precision the data cannot support.","ru":"Доступные публичные данные — совместные моменты результатов «игрок — турнир», а не полные последовательности дистанций. У разных распределений траекторий могут быть одинаковые среднее и дисперсия. Придуманные из этих моментов стрики создавали бы точность, которой в данных нет."},
  "oceanReport.faqScale": {"en":"Why show everything in BI?","ru":"Почему всё в BI?"},
  "oceanReport.faqScaleAnswer": {"en":"1 BI is the cost of one tournament buy-in including rake. Multiply a depth in BI by the full ticket to get the scenario’s currency amount. This is not an FX conversion; changing an Ocean ticket can also change its multiplier-tier mechanics.","ru":"1 BI — стоимость одного входа в турнир с рейком. Умножь глубину в BI на полный билет, чтобы получить сумму в валюте сценария. Это не конвертация валют; смена билета Ocean может также поменять механику уровней множителей."},
  "oceanReport.formatIncomplete": {"en":"Waiting for this format","ru":"Ожидается расчёт формата"},
  "oceanReport.noEstimate": {"en":"Not available","ru":"Нет оценки"},
  "oceanReport.methodologyFoot": {"en":"These are conditional model estimates, not a prediction of your next career. The most useful comparison holds the horizon and ROI fixed, then checks depth, duration and the chance of a bad finish together.","ru":"Это условные оценки модели, не прогноз твоей следующей дистанции. Полезнее всего фиксировать горизонт и ROI, а затем вместе смотреть глубину, длительность и вероятность плохого финиша."},
  "empirical.modelChoice": {"en":"Calculation model","ru":"Модель расчёта"},
  "empirical.primary": {"en":"Ocean KO · downside report","ru":"Ocean KO · просадки и стрики"},
  "empirical.mechanical": {"en":"Mechanical calculator","ru":"Механический калькулятор"},
  "empiricalOcean.cash": {"en":"Regular prizes","ru":"Обычные призы"},
  "empiricalOcean.bounty": {"en":"Bounties","ru":"Баунти"},
  "empiricalOcean.covariance": {"en":"Cash–bounty relationship · 2cov","ru":"Связь призов и баунти · 2cov"},
  "empiricalOcean.title": {"en":"From Space KO to Ocean KO","ru":"Из Space KO в Ocean KO"},
  "empiricalOcean.badge": {"en":"Experimental model","ru":"Экспериментальная модель"},
  "empiricalOcean.intro": {"en":"Observed Space results provide the starting point. Ocean rules change the cash and bounty components through a separate model scenario.","ru":"Реальные результаты Space задают основу. Правила Ocean меняют соотношение обычных призов и баунти в отдельном модельном сценарии."},
  "empiricalOcean.scope": {"en":"Space €10 · AFS 1000–1499 · includes TRIDENT","ru":"Space €10 · AFS 1000–1499 · включая TRIDENT"},
  "empiricalOcean.paidEntries": {"en":"tournaments counting re-entries","ru":"турниров с учётом реэнтри"},
  "empiricalOcean.trainingCount": {"en":"unique player–tournament events in the training anchor","ru":"уникальных событий «игрок — турнир» в обучающей основе"},
  "empiricalOcean.cohort": {"en":"Base: FF players on Winamax.fr, training window {from} – {through} ({months} months), fields 1000–1499 (mean field {field}, weighted by entries), including TRIDENT (3-max). Across all fields {range} the window has about {players} players. An event is all of one player's entries in one tournament.","ru":"Основа: игроки FF на Winamax.fr, окно обучения {from} – {through} ({months} мес.), поле 1000–1499 (в среднем {field} участников, по входам), включая TRIDENT (3-max). По всем полям {range} в окне около {players} игроков. Событие — все входы одного игрока в одном турнире."},
  "empiricalOcean.anchorError": {"en":"The ± on the Space card is the standard error of the anchor: σ and ROI were recomputed {months} times, each time leaving out one month of the window (month jackknife). It is not a confidence interval. The anchor's error also carries into the Ocean scenario but is not computed for it here; the θ range below does not include it.","ru":"± у Space — стандартная ошибка основы: σ и ROI пересчитаны {months} раз, каждый раз без одного месяца окна (джекнайф по месяцам). Это не доверительный интервал. Ошибка основы переносится и на сценарий Ocean, но здесь для него не посчитана; диапазон θ ниже её не включает."},
  "empiricalOcean.cap": {"en":"Bounty threshold in Space data","ru":"Порог баунти в данных Space"},
  "empiricalOcean.ticket": {"en":"Full Ocean ticket","ru":"Полный билет Ocean"},
  "empiricalOcean.theta": {"en":"Knockout participation scenario","ru":"Сценарий участия в нокаутах"},
  "empiricalOcean.thetaLow": {"en":"θ = 0.5 · lower","ru":"θ = 0,5 · ниже"},
  "empiricalOcean.thetaBase": {"en":"θ = 1 · baseline","ru":"θ = 1 · базовый"},
  "empiricalOcean.thetaHigh": {"en":"θ = 2 · higher","ru":"θ = 2 · выше"},
  "empiricalOcean.distance": {"en":"Distance, tournaments","ru":"Дистанция, турниров"},
  "empiricalOcean.invalidDistance": {"en":"Enter an integer from 1,000 to 1,000,000.","ru":"Введи целое число от 1 000 до 1 000 000."},
  "empiricalOcean.capNote": {"en":"The threshold caps a player's total bounty from one event in the source data. Regular prizes remain unchanged. Actual Ocean tournaments can pay larger bounties.","ru":"Порог ограничивает сумму баунти игрока за один турнир в исходных данных. Обычные призы сохраняются. Реальный Ocean выплачивает и более крупные баунти."},
  "empiricalOcean.tailNote": {"en":"This estimate excludes the full jackpot tail: it transports the capped Space anchor, not the full Ocean payoff distribution.","ru":"Оценка не охватывает полный хвост джекпотов: переносится ограниченная Space-база, а не полное распределение Ocean."},
  "empiricalOcean.space": {"en":"Space · historical anchor","ru":"Space · историческая основа"},
  "empiricalOcean.ocean": {"en":"Ocean · scenario, bounties capped","ru":"Ocean · сценарий, баунти до порога"},
  "empiricalOcean.sigma": {"en":"Dispersion scale σ","ru":"Масштаб разброса σ"},
  "empiricalOcean.perEntry": {"en":"BI · coefficient per tournament, counting re-entries","ru":"BI · коэффициент на турнир с учётом реэнтри"},
  "empiricalOcean.roi": {"en":"Reference ROI","ru":"ROI ориентира"},
  "empiricalOcean.sd": {"en":"Result SD over the distance","ru":"SD результата на дистанции"},
  "empiricalOcean.roiSd": {"en":"SD of average ROI","ru":"SD среднего ROI"},
  "empiricalOcean.pp": {"en":"pp","ru":"п.п."},
  "empiricalOcean.roiNote": {"en":"ROI is a reference from the selected historical cohort and its model transport. It is not an estimate of your ROI. It is computed with capped bounties, so it sits below the uncapped ROI; the lower the threshold, the bigger the gap.","ru":"ROI здесь — ориентир выбранной исторической когорты и его модельный перенос. Это не оценка твоего ROI. Он посчитан с обрезанными баунти, поэтому ниже необрезанного: чем ниже порог, тем больше разрыв."},
  "empiricalOcean.sigmaGap": {"en":"σ gap, Ocean over Space: {delta} BI ({percent}%). The prize pool explains {share}% of it (regular prizes are {ocean}% of the ticket in Ocean against {space}% in Space, mean prizes ×{ratio}); the rest comes from bounties.","ru":"Разница σ Ocean и Space: {delta} BI ({percent}%). Призовой фонд объясняет {share}% (обычные призы — {ocean}% билета в Ocean против {space}% в Space, средние призы ×{ratio}), остальное — баунти."},
  "empiricalOcean.horizonNote": {"en":"SD describes the scale of variation under stable, independent tournament clusters with re-entry. It is not a 95% interval, loss probability, or bankroll requirement.","ru":"SD показывает масштаб отклонений при стабильных независимых турнирных результатах с реэнтри. Это не 95% интервал, вероятность минуса или требуемый банкролл."},
  "empiricalOcean.sensitivity": {"en":"Contribution of the θ scenario","ru":"Вклад сценария θ"},
  "empiricalOcean.sensitivityNote": {"en":"The σ range across θ = 0.5 / 1 / 2 is the contribution of the knockout-participation assumption, separate from the sampling error of the Space anchor. It is not a confidence interval or a skill estimate.","ru":"Диапазон σ при θ = 0,5 / 1 / 2 — вклад предположения об участии в KO, отдельно от ошибки данных основы Space. Это не доверительный интервал и не оценка скилла."},
  "empiricalOcean.rangeEndUpper": {"en":"The upper end of the range comes from the θ = {theta} scenario, which did not meet the numerical precision threshold.","ru":"Верхняя граница диапазона задана сценарием θ = {theta}, который не прошёл порог численной точности."},
  "empiricalOcean.rangeEndLower": {"en":"The lower end of the range comes from the θ = {theta} scenario, which did not meet the numerical precision threshold.","ru":"Нижняя граница диапазона задана сценарием θ = {theta}, который не прошёл порог численной точности."},
  "empiricalOcean.precision": {"en":"Numerical precision of the selected scenario","ru":"Численная точность выбранного сценария"},
  "empiricalOcean.precisionSd": {"en":"Relative SE of the bounty σ ratio","ru":"Относительная SE коэффициента баунти σ"},
  "empiricalOcean.precisionGate": {"en":"threshold","ru":"порог"},
  "empiricalOcean.precisionMean": {"en":"Relative SE of the mean bounty ratio","ru":"Относительная SE коэффициента среднего баунти"},
  "empiricalOcean.precisionPass": {"en":"The selected scenario meets the numerical precision thresholds.","ru":"Выбранный сценарий проходит пороги точности расчёта."},
  "empiricalOcean.precisionFail": {"en":"The selected scenario does not yet meet every numerical precision threshold.","ru":"Выбранный сценарий пока не проходит все пороги точности расчёта."},
  "empiricalOcean.precisionAll": {"en":"{passed} of {total} scenarios meet the thresholds. This checks numerical precision, not the validity of transfer to Ocean.","ru":"Порог проходят {passed} из {total} сценариев. Это проверка численного расчёта, не подтверждение переноса на Ocean."},
  "empiricalOcean.precisionPilot": {"en":"The bridge is preliminary: {passed} of {total} scenarios meet the numerical precision thresholds. This checks numerical precision, not the validity of transfer to Ocean.","ru":"Мост предварительный: порог численной точности проходят {passed} из {total} сценариев. Это проверка численного расчёта, не подтверждение переноса на Ocean."},
  "empiricalOcean.precisionSome": {"en":"Some scenarios have not yet met the numerical precision threshold. The θ range does not correct for this numerical error.","ru":"Часть сценариев пока не прошла порог численной точности. Диапазон θ эту ошибку расчёта не исправляет."},
  "empiricalOcean.pilot": {"en":"The numerical transport is based on a pilot run. The θ range does not cover all numerical uncertainty.","ru":"Численный перенос пока рассчитан пилотным прогоном. Диапазон θ не включает всю ошибку расчёта."},
  "empiricalOcean.unavailable": {"en":"Verifiable transport data are unavailable for this combination. No numerical Ocean estimate is shown.","ru":"Для этого сочетания нет проверяемых данных переноса. Числовая оценка Ocean недоступна."},
  "empiricalOcean.risk": {"en":"Components of variance","ru":"Из чего складывается дисперсия"},
  "empiricalOcean.riskNote": {"en":"These contributions account for re-entry. Joint cash and bounty variation is preserved during transport.","ru":"Вклады уже учитывают реэнтри. Совместные колебания призов и баунти сохраняются при переносе."},
  "empiricalOcean.total": {"en":"Total · σ²","ru":"Всего · σ²"},
  "empiricalOcean.method": {"en":"Assumptions and scope","ru":"Допущения и область применения"},
  "empiricalOcean.methodGrain": {"en":"The distance counts each re-entry as another tournament. Historical results combine all of a player's entries into one unique player–tournament event; repeat entries remain in the total cost and distance. The mechanical transport models one entry, so applying its ratios to re-entry history remains an unvalidated assumption.","ru":"В счётчике дистанции каждый реэнтри добавляет ещё один турнир. Исторические результаты объединяют все входы игрока в одно уникальное событие «игрок — турнир»; повторные входы сохраняются в затратах и дистанции. Механический перенос моделирует один вход, поэтому его применение к истории с реэнтри остаётся непроверенным допущением."},
  "empiricalOcean.methodField": {"en":"One calculation at 1,000 players represents fields 1000–1499. Space uses a €10 ticket; Ocean uses $10 or $100. These are native room currencies, not an FX conversion.","ru":"Для полей 1000–1499 используется один расчёт на 1000 участников. Билет Space — €10; Ocean — $10 или $100. Это собственные валюты комнат, не валютная конвертация."},
  "empiricalOcean.methodEconomics": {"en":"The scenario allocates 50% of the full ticket to bounties, with 10% Space rake and 8% Ocean rake. The shape of Ocean's regular-prize table is assumed to match Space's; only the scale carries over (regular prizes are 42% of the ticket in Ocean against 40% in Space). Other ticket splits do not transfer automatically.","ru":"В сценарии 50% полного билета идёт в баунти; рейк Space 10%, Ocean 8%. Форма таблицы обычных призов Ocean принята такой же, как у Space: переносится только масштаб (обычные призы — 42% билета в Ocean и 40% в Space). Другой состав билета сюда не переносится автоматически."},
  "empiricalOcean.methodCap": {"en":"The model transports moments of capped Space payouts. It does not identify an actual Ocean payoff distribution with the same cap. Full jackpot tails, paths, and quantiles remain unknown.","ru":"Переносятся моменты ограниченных Space-выплат. Результат не является распределением реального Ocean с таким же порогом. Полный хвост крупных призов, траектории и квантили здесь не определены."},
  "empiricalOcean.methodTheta": {"en":"θ sets the hero's relative weight when assigning knockouts. The model retains each wheel, head inheritance, and the winner's final spin; θ is not fitted to the history.","ru":"θ задаёт относительный вес героя при выборе получателя KO. Модель сохраняет отдельные колёса, наследование головы и финальный спин победителя; θ не подогнан к истории."},
  "shape.inconsistentFinishLocks": {
    en: "Pinned finish probabilities conflict with each other or the row’s ITM, or P(top-3) is pinned without P(1st) or P(FT), which the model cannot hold.",
    ru: "Закреплённые вероятности финишей противоречат друг другу или ITM строки, либо P(топ-3) закреплена без P(1-е) или P(финалка), и модель не может её удержать.",
  },
  "shape.clearFinishLocks": { en: "Clear finish locks", ru: "Снять фиксацию финишей" },
  "results.inputsChanged": {
    en: "Settings have changed. These results and their share link still describe the completed run. Run again to apply your changes.",
    ru: "Настройки изменены. Эти результаты и ссылка относятся к завершённому прогону. Запустите расчёт снова, чтобы применить изменения.",
  },
  "changelog.v078.summary": {
    en: "Refreshed sliders and number fields: filled tracks, larger touch targets, visible keyboard focus and clearer invalid-value feedback. The familiar layout and input behavior are preserved.",
    ru: "Обновлены ползунки и числовые поля: заполненная дорожка, удобнее захват на телефоне, заметный фокус с клавиатуры и подсветка неверного значения. Сохранены привычная компоновка и поведение ввода.",
  },
  "changelog.v077.summary": {
    en: "Corrected payouts, bankroll recommendations, leaderboard and satellite statistics. Completed runs keep their settings; PrimeDope comparisons, saved schedules and CSV imports stay consistent.",
    ru: "Исправлены выплаты, рекомендации по банкроллу, статистика лидерборда и сателлитов. Результаты сохраняют настройки своего прогона; исправлены сравнения PrimeDope, сохранение расписаний и импорт CSV.",
  },
  "pd.model.primedope": {"en":"PrimeDope","ru":"PrimeDope"},
  "pd.model.alpha": {"en":"Our calibrated model","ru":"Наша калиброванная модель"},
  "pd.copyLogs": {"en":"Copy PD logs","ru":"Скопировать логи PD"},
  "pd.copyLogs.done": {"en":"Copied ✓","ru":"Скопировано ✓"},
  "pd.copyLogs.title": {"en":"Copy the PrimeDope diagnostic log to the clipboard","ru":"Скопировать диагностический лог PrimeDope в буфер обмена"},
  "pd.report.subtitle": {"en":"The same report layout as PrimeDope, for direct comparison","ru":"Формат отчёта PrimeDope для прямого сравнения"},
  "pd.report.returns": {"en":"Return, EV and volatility","ru":"Доходность, EV и разброс"},
  "pd.report.tournaments": {"en":"Tournaments","ru":"Турниры"},
  "pd.report.samples": {"en":"Samples","ru":"Сэмплы"},
  "pd.report.buyIns": {"en":"Total buy-ins","ru":"Сумма бай-инов"},
  "pd.report.expectedProfit": {"en":"Expected profit","ru":"Ожидаемый профит"},
  "pd.report.expectedProfit.beforeTilt": {"en":"Expected profit before tilt","ru":"Ожидаемый профит без тильта"},
  "pd.report.mean": {"en":"Simulated mean profit","ru":"Средний профит симуляции"},
  "pd.report.expectedRoi": {"en":"Expected ROI","ru":"Ожидаемый ROI"},
  "pd.report.realizedRoi": {"en":"Simulated ROI","ru":"ROI симуляции"},
  "pd.report.stdDev": {"en":"Simulated standard deviation","ru":"Стандартное отклонение симуляции"},
  "pd.report.intervals": {"en":"Outcome intervals · normal approximation, as PrimeDope prints them","ru":"Интервалы результатов · нормальное приближение, как печатает PrimeDope"},
  "pd.report.intervalLine": {"en":"{coverage} · mean ± {k} SD","ru":"{coverage} · среднее ± {k} SD"},
  "pd.report.bankroll": {"en":"Bankroll for a given risk of ruin","ru":"Банкролл для заданного риска разорения"},
  "pd.report.ror50": {"en":"50% risk of ruin","ru":"Риск разорения 50%"},
  "pd.report.ror15": {"en":"15% risk of ruin","ru":"Риск разорения 15%"},
  "pd.report.ror5": {"en":"5% risk of ruin","ru":"Риск разорения 5%"},
  "pd.report.ror1": {"en":"1% risk of ruin","ru":"Риск разорения 1%"},
  "pd.report.ror5Gaussian": {"en":"5% risk · Gaussian estimate","ru":"Риск 5% · гауссова оценка"},
  "pd.report.ror1Gaussian": {"en":"1% risk · Gaussian estimate","ru":"Риск 1% · гауссова оценка"},
  "pd.report.neverBelow": {"en":"Runs that never fell below zero profit","ru":"Раны, где профит не опускался ниже нуля"},
  "pd.report.probLoss": {"en":"Chance of loss after {n} {_tournament}","ru":"Вероятность убытка на дистанции: {n} {_tournament}"},
  "pd.delta.pp": {"en":"{value} percentage points","ru":"{value} процентных пунктов"},
  "pd.delta.tournaments": {"en":"{value} {_tournament}","ru":"{value} {_tournament}"},
  "pd.calibrationClamped": {"en":"PrimeDope could not reach the configured payout for {row}: requested {target}, modeled {actual} per tournament. These results use the modeled payout.","ru":"PrimeDope не достиг заданной выплаты для {row}: запрошено {target}, смоделировано {actual} за турнир. Результаты рассчитаны по смоделированной выплате."},
  "pd.freeItmUnreachable": {"en":"In the PrimeDope comparison pass our finish model could not reach the ROI set for {row}, even with its ITM, finish locks and top-heaviness left free: requested {target}, modeled {actual} per tournament. That pane uses the modeled payout.","ru":"В прогоне сравнения с PrimeDope наша модель финишей не смогла выйти на заданный ROI для {row} даже без фиксации ITM, финишей и настройки топ-хеви: запрошено {target}, смоделировано {actual} за турнир. Эта панель рассчитана по смоделированной выплате."},
  "calibration.targetUnreachable": {"en":"The finish model could not reach the ROI set for {row} at its ITM: requested {target}, modeled {actual} per tournament. These results use the modeled payout.","ru":"Модель финишей не смогла выйти на заданный ROI для {row} при его ITM: запрошено {target}, смоделировано {actual} за турнир. Результаты рассчитаны по смоделированной выплате."},
  "pd.calibrationClamped.range": {"en":"PrimeDope could not reach the configured payout for {row}. The biggest miss is at a field of {field}: requested {target}, modeled {actual} per tournament. These results use the modeled payouts of every field size.","ru":"PrimeDope не достиг заданной выплаты для {row}. Наибольший промах — при размере поля {field}: запрошено {target}, смоделировано {actual} за турнир. Результаты рассчитаны по смоделированным выплатам всех размеров поля."},
  "pd.freeItmUnreachable.range": {"en":"In the PrimeDope comparison pass our finish model could not reach the ROI set for {row}, even with its ITM, finish locks and top-heaviness left free. The biggest miss is at a field of {field}: requested {target}, modeled {actual} per tournament. That pane uses the modeled payouts of every field size.","ru":"В прогоне сравнения с PrimeDope наша модель финишей не смогла выйти на заданный ROI для {row} даже без фиксации ITM, финишей и настройки топ-хеви. Наибольший промах — при размере поля {field}: запрошено {target}, смоделировано {actual} за турнир. Эта панель рассчитана по смоделированным выплатам всех размеров поля."},
  "calibration.targetUnreachable.range": {"en":"The finish model could not reach the ROI set for {row} at its ITM. The biggest miss is at a field of {field}: requested {target}, modeled {actual} per tournament. These results use the modeled payouts of every field size.","ru":"Модель финишей не смогла выйти на заданный ROI для {row} при его ITM. Наибольший промах — при размере поля {field}: запрошено {target}, смоделировано {actual} за турнир. Результаты рассчитаны по смоделированным выплатам всех размеров поля."},
  "chart.traj.profit": {"en":"Profit","ru":"Профит"},
  "chart.itmBadge.tip": {"en":"In-the-money rate: {value}%","ru":"Частота попадания в призы: {value}%"},
  "runs.capturedMax": {"en":"Stored paths, at most: {n}","ru":"Сохранённых траекторий, не более: {n}"},
  "stat.probProfit.shiftedSurvival": {"en":"The never-busted estimate is unavailable for this adjusted view.","ru":"Оценка «без банкротства» недоступна для этого скорректированного вида."},
  "controls.brLeaderboard.lookupError.incomplete": {"en":"Some usernames returned no data. Previous totals are unchanged. Check every nickname and try again.","ru":"Для части ников нет данных. Прежние итоги сохранены. Проверь все ники и повтори запрос."},
  "controls.brLeaderboard.lookupError.rate-limited": {"en":"Too many lookup requests. Previous totals are unchanged; try again in {seconds} seconds.","ru":"Слишком много запросов. Прежние итоги сохранены; повтори через {seconds} сек."},
  "weakness.tag.finishes": {"en":"FINISHES","ru":"ФИНИШИ"},
  "weakness.tag.formats": {"en":"FORMATS","ru":"ФОРМАТЫ"},
  "weakness.tag.trap": {"en":"CAVEAT","ru":"ОГОВОРКА"},
  "weakness.tag.converge": {"en":"ALIGNMENT","ru":"СОВПАДЕНИЕ"},
  "weakness.tag.precision": {"en":"PRECISION","ru":"ТОЧНОСТЬ"},
  "weakness.tag.boundary": {"en":"LIMITS","ru":"ГРАНИЦЫ"},
  "weakness.tag.bands": {"en":"BANDS","ru":"ИНТЕРВАЛЫ"},
  "weakness.tag.schedule": {"en":"SCHEDULE","ru":"РАСПИСАНИЕ"},
  "weakness.tag.paths": {"en":"PATHS","ru":"ТРАЕКТОРИИ"},
  "weakness.tag.empirical": {"en":"EMPIRICAL","ru":"ЭМПИРИКА"},
  "weakness.tag.input": {"en":"INPUT","ru":"ВВОД"},
  "weakness.tag.tails": {"en":"TAILS","ru":"ХВОСТЫ"},
  "row.importTooMany": {"en":"The schedule can contain at most {max} rows. No rows were imported. Reduce the import or replace the current schedule.","ru":"В расписании может быть не больше {max} строк. Импорт не выполнен. Уменьши число строк или замени текущее расписание."},
  "controls.alphaUnavailable": {"en":"Manual alpha is available only for the three real-data tilt models. This model uses its calibrated or fixed shape.","ru":"Ручной alpha доступен только в трёх real-data tilt моделях. Здесь используется калибруемая или фиксированная форма."},
  // Header
  "app.samples": { en: "samples", ru: "сэмплов" },

  // Model labels (pills)
  "model.power-law": { en: "Power-law finish model", ru: "Степенная модель" },
  "model.linear-skill": { en: "Linear-skill finish model", ru: "Линейная модель скилла" },
  "model.stretched-exp": { en: "Stretched-exp finish model", ru: "Растянутая экспонента" },
  "model.uniform": { en: "Uniform finish model", ru: "Равномерная модель" },
  "model.empirical": { en: "Empirical finish model", ru: "Эмпирическая модель" },
  "model.plackett-luce": { en: "Plackett–Luce finish model", ru: "Модель Плакетта–Льюса" },
  "model.freeze-realdata-step": {
    en: "Freezeout real-data (step)",
    ru: "Фризаут по реал-дате (шаги)",
  },
  "model.freeze-realdata-linear": {
    en: "Freezeout real-data (linear)",
    ru: "Фризаут по реал-дате (линейная)",
  },
  "model.freeze-realdata-tilt": {
    en: "Freezeout real-data (hybrid tilt)",
    ru: "Фризаут по реал-дате (гибрид tilt)",
  },
  "model.pko-realdata-step": {
    en: "PKO real-data (step)",
    ru: "ПКО по реал-дате (шаги)",
  },
  "model.pko-realdata-linear": {
    en: "PKO real-data (linear)",
    ru: "ПКО по реал-дате (линейная)",
  },
  "model.pko-realdata-tilt": {
    en: "PKO real-data (hybrid tilt)",
    ru: "ПКО по реал-дате (гибрид tilt)",
  },
  "model.mystery-realdata-step": {
    en: "Mystery, PKO + freezeout splice (step)",
    ru: "Мистери, склейка PKO + фризаут (шаги)",
  },
  "model.mystery-realdata-linear": {
    en: "Mystery, PKO + freezeout splice (linear)",
    ru: "Мистери, склейка PKO + фризаут (линейная)",
  },
  "model.mystery-realdata-tilt": {
    en: "Mystery, PKO + freezeout splice (hybrid tilt)",
    ru: "Мистери, склейка PKO + фризаут (гибрид tilt)",
  },
  "model.powerlaw-realdata-influenced": {
    en: "Power-law (α from ROI, ITM from the row)",
    ru: "Power-law (α под ROI, ITM строки)",
  },

  // Sections
  "section.schedule.title": { en: "Schedule", ru: "Расписание" },
  "section.controls.title": { en: "Simulation launch", ru: "Запуск симуляции" },
  "section.results.title": { en: "Results", ru: "Результаты" },
  "section.results.subtitle": {
    en: "Simulated runs: {samples}, tournaments in each run: {tourneys}",
    ru: "Симуляций: {samples}, турниров в каждой: {tourneys}",
  },

  // Demo scenarios
  "demo.label": { en: "Example schedules", ru: "Примеры расписаний" },
  "a11y.skipToContent": {
    en: "Skip to content",
    ru: "К содержимому",
  },
  "corner.advanced.disable": {
    en: "Disable advanced mode",
    ru: "Выключить расширенный режим",
  },
  "corner.advanced.enable": {
    en: "Enable advanced mode",
    ru: "Включить расширенный режим",
  },
  "corner.advanced.stateOn": {
    en: "Advanced mode: on",
    ru: "Расширенный режим: вкл",
  },
  "corner.advanced.stateOff": {
    en: "Advanced mode: off",
    ru: "Расширенный режим: выкл",
  },
  "corner.theme.toLight": {
    en: "Switch to light theme",
    ru: "Включить светлую тему",
  },
  "corner.theme.toDark": {
    en: "Switch to dark theme",
    ru: "Включить тёмную тему",
  },
  "corner.theme.light": {
    en: "Light theme",
    ru: "Светлая тема",
  },
  "corner.theme.dark": {
    en: "Dark theme",
    ru: "Тёмная тема",
  },
  "demo.choosePlaceholder": {
    en: "Pick a scenario",
    ru: "Выбрать пример",
  },
  "schedule.reset": { en: "Reset schedule", ru: "Сбросить расписание" },
  "schedule.resetHint": {
    en: "Replace the whole schedule with a single default MTT row. Global controls stay as-is.",
    ru: "Заменить всё расписание одной строкой-дефолтом. Общие настройки сверху не трогаются.",
  },
  "schedule.resetConfirm": {
    en: "Replace the current schedule with a single default row?",
    ru: "Заменить текущее расписание одной строкой-дефолтом?",
  },
  "demo.loadConfirm": {
    en: "Replace your current schedule and settings with this example? What you have now will be overwritten.",
    ru: "Заменить текущее расписание и настройки этим примером? То, что сейчас на экране, будет перезаписано.",
  },
  "demo.brLeaderboard": {
    en: "BR leaderboard promo",
    ru: "BR leaderboard promo",
  },
  "demo.primedopeReference": {
    en: "$50 standard MTT",
    ru: "$50 обычный турнир",
  },
  "demo.romeoPro": { en: "RomeoPro mode", ru: "Режим Ромеопро" },
  "demo.smallFieldTopReg": {
    en: "Top reg — small fields (100p, ITM 18.7%, AFS ~6.5)",
    ru: "Топ-рег малых полей (100p, ITM 18.7%, AFS ~6.5)",
  },
  "demo.midStakesReg": {
    en: "Mid-stakes reg ($55, 1000p, +8% ROI)",
    ru: "Мидстейкс-рег ($55, 1000p, +8% ROI)",
  },
  "demo.microHighVolume": {
    en: "Microstakes grind ($5, 3000p, 10k/mo)",
    ru: "Микростейкс-гринд ($5, 3000p, 10k/мес)",
  },
  "demo.highRollerSunday": {
    en: "High Roller Sunday ($530, 500p)",
    ru: "HighRoller Sunday ($530, 500p)",
  },
  "demo.mixedFreezePko": {
    en: "Mixed mode (freeze + PKO, $22-$55)",
    ru: "Микс фриз+PKO ($22-$55)",
  },
  "demo.mixedDailyAllFormats": {
    en: "Daily mix (freeze + PKO + Mystery, $11-$55)",
    ru: "Daily mix: фриз+PKO+Mystery ($11-$55)",
  },
  "demo.mixedGgWithBr": {
    en: "GG mix (BR + Mystery + PKO, $3-$25)",
    ru: "GG mix: BR+Mystery+PKO ($3-$25)",
  },
  "demo.mixedSundayMajors": {
    en: "Sunday mix (freeze + PKO + Mystery, $55-$215)",
    ru: "Sunday mix: фриз+PKO+Mystery ($55-$215)",
  },

  "userPreset.label": { en: "My presets", ru: "Мои пресеты" },
  "userPreset.saveCurrent": { en: "Save current", ru: "Сохранить текущий" },
  "userPreset.mine": { en: "Saved", ru: "Сохранено" },
  "userPreset.builtin": { en: "Built-in", ru: "Встроенный" },
  "userPreset.delete": { en: "Delete", ru: "Удалить" },
  "userPreset.share": {
    en: "Copy share link",
    ru: "Скопировать ссылку",
  },
  "userPreset.shareCopied": { en: "Link copied", ru: "Ссылка скопирована" },
  "userPreset.shareFallback": {
    en: "Copy this link manually:",
    ru: "Скопируй ссылку вручную:",
  },
  "userPreset.promptName": {
    en: "Name this preset:",
    ru: "Название пресета:",
  },
  "userPreset.confirmDelete": {
    en: "Delete this preset?",
    ru: "Удалить пресет?",
  },
  "userPreset.saveFailed": {
    en: "The preset was not saved: browser storage is full or blocked.",
    ru: "Пресет не сохранён: хранилище браузера заполнено или заблокировано.",
  },
  "notice.shareLinkInvalid": {
    en: "This share link could not be read (it may have been cut off, or it comes from an incompatible version), so nothing was loaded from it.",
    ru: "Эту ссылку не удалось прочитать (возможно, она обрезана или создана несовместимой версией), поэтому из неё ничего не загружено.",
  },
  "notice.storageFailed": {
    en: "Browser storage is full or blocked, so this schedule is not being saved and will be gone after a reload.",
    ru: "Хранилище браузера заполнено или заблокировано: расписание не сохраняется и пропадёт после перезагрузки страницы.",
  },
  "notice.dismiss": { en: "Dismiss", ru: "Скрыть" },

  // Schedule editor
  "row.label": { en: "Label", ru: "Турнир" },
  "row.players": { en: "AFS", ru: "AFS" },
  "row.playersFromRange": {
    en: "Read-only: this row plays a field-size range, and AFS is its midpoint. Edit Min / Max in the row's Advanced panel.",
    ru: "Только чтение: строка играет диапазон размеров поля, а AFS — его середина. Мин / Макс меняются в расширенных параметрах строки.",
  },
  "row.playersFromRangeBasic": {
    en: "Read-only: this row plays a field-size range, and AFS is its midpoint. The range can only be edited in advanced mode.",
    ru: "Только чтение: строка играет диапазон размеров поля, а AFS — его середина. Диапазон меняется только в продвинутом режиме.",
  },
  "row.playersRangeReadout": {
    en: "Range {min}–{max}, {n} sizes",
    ru: "Диапазон {min}–{max}, размеров: {n}",
  },
  "row.buyIn": { en: "Buy-in", ru: "Бай-ин" },
  "row.buyIn.oceanTitle": {
    en: "Ocean KO: a single number is the full ticket, 100 = $92 prizes + $8 fee. \"92+8\" spells out the same row.",
    ru: "Ocean KO: одно число — полный билет, 100 = $92 призовых + $8 рейка. «92+8» задаёт ту же строку.",
  },
  "row.buyIn.normalizeBr": {
    en: "standard {value}",
    ru: "станд. {value}",
  },
  "row.buyIn.normalizeBrHint": {
    en: "Battle Royale tiers use a room-style total ticket. Click to snap this row back to a regular buy-in + rake structure: {value}.",
    ru: "У Battle Royale хранится румовский total-ticket. Кликни, чтобы вернуть строку к обычной структуре бай-ина + рейка: {value}.",
  },
  "row.import": { en: "Import…", ru: "Импорт…" },
  "row.importTitle": {
    en: "Import schedule — one tourney per line: label, players, buyIn (50+5), roi%, count, payout. Columns split on commas, semicolons or tabs; a decimal comma (12,5) needs semicolons or tabs.",
    ru: "Импорт расписания — один турнир в строку: название, поле, бай-ин (50+5), roi%, count, payout. Столбцы делятся запятыми, точками с запятой или табами; десятичная запятая (12,5) требует точек с запятой или табов.",
  },
  "row.importFile": { en: "upload file", ru: "файл" },
  "row.importAppend": { en: "Append", ru: "Добавить" },
  "row.importReplace": { en: "Replace all", ru: "Заменить всё" },
  "row.importCancel": { en: "cancel", ru: "отмена" },
  "row.importErr.minCells": {
    en: "line {line}: need at least label, players, buyIn",
    ru: "строка {line}: нужны минимум название, игроки и бай-ин",
  },
  "row.importErr.tooManyColumns": {
    en: "line {line}: too many columns (max {max}: label, players, buyIn, roi, count, payout); a decimal comma needs \";\" between the columns",
    ru: "строка {line}: слишком много столбцов (максимум {max}: название, игроки, бай-ин, roi, число, выплаты); с десятичной запятой столбцы разделяют знаком «;»",
  },
  "row.importErr.decimalComma": {
    en: "line {line}: \"{pair}\" reads as two cells (roi {roi}, count {count}), not a decimal comma; write {roi}.{count} or separate the columns with \";\"",
    ru: "строка {line}: «{pair}» читается как две ячейки (roi {roi}, число {count}), а не как десятичная запятая; напиши {roi}.{count} или раздели столбцы знаком «;»",
  },
  "row.importErr.thousandsComma": {
    en: "line {line}: \"{pair}\" can be read two ways: one number, {joined}, with a thousands separator, or two cells (players {players}, buy-in {buyIn}). Write {joined} for the first, or put a space after the comma in \"{pair}\" for the second",
    ru: "строка {line}: «{pair}» можно прочитать двояко: как одно число {joined} с разделителем тысяч или как две ячейки (игроки {players}, бай-ин {buyIn}). Для первого напиши {joined}, для второго поставь пробел после запятой в «{pair}»",
  },
  "row.importErr.thousandsCommaGroups": {
    en: "line {line}: \"{pair}\" reads as {joined} with thousands separators, which would shift the columns; write {joined}",
    ru: "строка {line}: «{pair}» читается как {joined} с разделителями тысяч, и столбцы съехали бы; напиши {joined}",
  },
  "row.importErr.players": {
    en: "line {line}: players must be 2..{max}",
    ru: "строка {line}: игроков должно быть от 2 до {max}",
  },
  "row.importErr.buyIn": {
    en: "line {line}: bad buy-in \"{value}\"",
    ru: "строка {line}: неверный бай-ин «{value}»",
  },
  "row.importErr.roiNumber": {
    en: "line {line}: roi must be a plain number",
    ru: "строка {line}: roi должен быть обычным числом",
  },
  "row.importErr.roiRange": {
    en: "line {line}: roi must be {min}..{max} (percent)",
    ru: "строка {line}: roi должен быть от {min} до {max} (в процентах)",
  },
  "row.importErr.count": {
    en: "line {line}: count must be 1..{max}",
    ru: "строка {line}: число турниров должно быть от 1 до {max}",
  },
  "row.importErr.payout": {
    en: "line {line}: unknown payout \"{value}\"",
    ru: "строка {line}: неизвестная сетка выплат «{value}»",
  },
  "row.importLabel": {
    en: "Imported {n}",
    ru: "Импорт {n}",
  },
  "row.roi": { en: "ROI %", ru: "ROI %" },
  "row.payouts": { en: "Payouts", ru: "Выплаты" },
  "row.payoutCompat.tooFew": {
    en: "AFS too small",
    ru: "AFS мал",
  },
  "row.payoutCompat.tooMany": {
    en: "AFS too large",
    ru: "AFS велик",
  },
  "row.payoutCompat.min": { en: "min", ru: "мин" },
  "row.payoutCompat.max": { en: "max", ru: "макс" },
  "row.payoutCompat.unavailable": {
    en: "Unavailable",
    ru: "Недоступно",
  },
  "row.payoutCompat.wrongGameType": {
    en: "Not for {gameType}",
    ru: "Не для формата {gameType}",
  },
  "row.payoutGroup.real2026": {
    en: "Real 2026 structures",
    ru: "Реальные структуры 2026",
  },
  "row.payoutGroup.generic": {
    en: "Generic presets",
    ru: "Обобщённые пресеты",
  },
  "row.payoutGroup.legacy": {
    en: "Legacy",
    ru: "Устаревшее",
  },
  "row.payoutLegacyCustom": {
    en: "Legacy custom (read-only)",
    ru: "Устаревшая своя сетка (только чтение)",
  },
  "payout.mtt-pokerstars.short": {
    en: "PokerStars SCOOP (2026)",
    ru: "PokerStars SCOOP (2026)",
  },
  "payout.mtt-pokerstars.full": {
    en: "PokerStars SCOOP 119-L Main · calibrated to 2026-03-25 sample",
    ru: "PokerStars SCOOP 119-L Main · откалибровано по выборке от 2026-03-25",
  },
  "payout.mtt-sunday-million.short": {
    en: "Sunday Million (2026)",
    ru: "Sunday Million (2026)",
  },
  "payout.mtt-sunday-million.full": {
    en: "PokerStars Sunday Million · real 2026 curve",
    ru: "PokerStars Sunday Million · реальная кривая 2026",
  },
  "payout.mtt-gg.short": {
    en: "Mini CoinMasters (2026)",
    ru: "Mini CoinMasters (2026)",
  },
  "payout.mtt-gg.full": {
    en: "CoinPoker Mini CoinMasters · calibrated to 2026-04-14 sample",
    ru: "CoinPoker Mini CoinMasters · откалибровано по выборке от 2026-04-14",
  },
  "payout.mtt-gg-freeze.short": {
    en: "GG Freezeout (2026)",
    ru: "GG Freezeout (2026)",
  },
  "payout.mtt-gg-freeze.full": {
    en: "GGPoker freezeouts · fitted to real 2026 prizes, checked on 2025",
    ru: "Фризауты GGPoker · подогнано под реальные призы 2026, проверено на 2025",
  },
  "payout.mtt-gg-bounty.short": {
    en: "Mini CoinHunter PKO (2026)",
    ru: "Mini CoinHunter PKO (2026)",
  },
  "payout.mtt-gg-bounty.full": {
    en: "CoinPoker Mini CoinHunter PKO · calibrated to 2026-04-14 sample",
    ru: "CoinPoker Mini CoinHunter PKO · откалибровано по выборке от 2026-04-14",
  },
  "payout.mtt-gg-mystery.short": {
    en: "GG Mystery Bounty",
    ru: "GG Mystery Bounty",
  },
  "payout.mtt-gg-mystery.full": {
    en: "GG Mystery Bounty · ITM-phase envelopes · 13% paid, 1st ≈ 9–12.5% from 550 entries, more on smaller fields (29% at 50)",
    ru: "GG Mystery Bounty · конверты ITM-фазы · платят 13%, 1-е место ≈ 9–12,5% при поле от 550 участников, на меньших полях доля выше (29% при 50)",
  },
  "payout.mtt-primedope.short": {
    en: "PrimeDope payouts",
    ru: "Выплаты PrimeDope",
  },
  "payout.mtt-primedope.full": {
    en: "PrimeDope native payout curves (15% paid)",
    ru: "Родные кривые выплат PrimeDope (платят 15%)",
  },
  "payout.mtt-standard.short": {
    en: "MTT Standard 15%",
    ru: "MTT Standard 15%",
  },
  "payout.mtt-standard.full": {
    en: "MTT · Standard (15% paid)",
    ru: "MTT · Standard (платят 15%)",
  },
  "payout.mtt-flat.short": {
    en: "MTT Flat 20%",
    ru: "MTT Flat 20%",
  },
  "payout.mtt-flat.full": {
    en: "MTT · Flat (20% paid)",
    ru: "MTT · Flat (платят 20%)",
  },
  "payout.mtt-top-heavy.short": {
    en: "MTT Top-heavy 12%",
    ru: "MTT Top-heavy 12%",
  },
  "payout.mtt-top-heavy.full": {
    en: "MTT · Top-heavy (12% paid)",
    ru: "MTT · Top-heavy (платят 12%)",
  },
  "payout.battle-royale.short": {
    en: "GG Battle Royal",
    ru: "GG Battle Royal",
  },
  "payout.battle-royale.full": {
    en: "GG Battle Royal · 18-max, top-3 paid",
    ru: "GG Battle Royal · 18-max, платят топ-3",
  },
  "payout.satellite-ticket.short": {
    en: "Satellite (tickets)",
    ru: "Сателлит (билеты)",
  },
  "payout.satellite-ticket.full": {
    en: "Satellite · ticket cliff (10% seats)",
    ru: "Сателлит · билетный обрыв (10% мест)",
  },
  "payout.sng-50-30-20.short": {
    en: "SNG 50/30/20",
    ru: "SNG 50/30/20",
  },
  "payout.sng-50-30-20.full": {
    en: "SNG · 50/30/20",
    ru: "SNG · 50/30/20",
  },
  "payout.sng-65-35.short": {
    en: "SNG 65/35",
    ru: "SNG 65/35",
  },
  "payout.sng-65-35.full": {
    en: "SNG · 65/35",
    ru: "SNG · 65/35",
  },
  "payout.winner-takes-all.short": {
    en: "Winner takes all",
    ru: "Победитель берёт всё",
  },
  "payout.winner-takes-all.full": {
    en: "Winner takes all",
    ru: "Победитель берёт всё",
  },
  "row.brTierPlaceholder": {
    en: "BR tier",
    ru: "Уровень BR",
  },
  "row.sitThroughOn": {
    en: "on",
    ru: "вкл",
  },
  "row.buyIn.title": {
    en: "50+5 = $50 buy-in + $5 rake (or just a number)",
    ru: "50+5 = $50 бай-ин + $5 рейк (или просто число)",
  },
  "row.count": {
    en: "Tournaments",
    ru: "Турниры",
  },
  "row.addRow": { en: "Add row", ru: "Добавить" },
  "row.duplicate": { en: "Duplicate row", ru: "Дублировать ряд" },
  "row.maxRows": {
    en: "Schedule is capped at {n} rows",
    ru: "В расписании не больше {n} рядов",
  },
  "row.delete": { en: "Delete", ru: "Удалить" },
  "row.gameType": { en: "Game type", ru: "Тип игры" },
  "row.gameType.freezeout": { en: "Freezeout", ru: "Фризаут" },
  "row.gameType.pko": { en: "PKO", ru: "PKO" },
  "row.gameType.oceanKo": { en: "Ocean KO", ru: "Ocean KO" },
  "oceanKo.totalTicket": { en: "Total entry cost, $", ru: "Полная цена входа, $" },
  "oceanKo.sigmaBounds": { en: "Model SD bounds per tournament", ru: "Границы σ одного турнира по модели" },
  "oceanKo.previewNote": {
    en: "The interval bounds the model variance; it is not a confidence interval. Bounty EV includes all multipliers; a separate jackpot share has not been estimated.",
    ru: "Это границы дисперсии модели, а не доверительный интервал. EV баунти включает все множители; отдельная доля джекпотов не оценивалась.",
  },
  "oceanKo.syntheticHint": {
    en: "Bounties: 50/92 of the entry excluding the fee. Use My schedule for your own split. Dollar thresholds make the entry cost matter even for variance measured in buy-ins.",
    ru: "Баунти: 50/92 суммы без рейка. Для своих долей используй «Моё расписание». Из-за долларовых порогов цена входа влияет даже на дисперсию в бай-инах.",
  },
  "results.oceanKo.model": {
    en: "Ocean KO: the simulation includes progressive bounty transfers, GG multipliers and the champion's final spin. KO opponents are random among survivors; the finish distribution and a bounty scaling factor encode the chosen ROI. Rare jackpots can make sample SD and bankroll estimates unstable. The convergence cards use a conservative variance bound.",
    ru: "Ocean KO: симуляция учитывает передачу прогрессивных баунти, множители GG и финальный спин победителя. Выбивающий выбирается случайно среди оставшихся игроков; заданный ROI отражён в распределении мест и масштабе баунти. Из-за редких джекпотов выборочные σ и оценки банкролла могут заметно колебаться. Карточки сходимости используют консервативную границу дисперсии.",
  },
  "chart.convergence.format.ocean-ko": { en: "Ocean KO", ru: "Ocean KO" },
  "chart.convergence.oceanKo.rakeTitle": {
    en: "Fee as a percentage of the entry excluding the fee. The total entry stays fixed; changing the fee recalculates prize and bounty amounts and the variance bound.",
    ru: "Рейк в процентах от суммы без комиссии. Полная цена входа остаётся фиксированной; изменение рейка пересчитывает призы, баунти и границу дисперсии.",
  },
  "chart.convergence.oceanKo.upperBound": {
    en: "Conservative distance · upper bound on model variance",
    ru: "Консервативная дистанция · верхняя граница дисперсии модели",
  },
  "proveEdge.footnote.oceanKo": {
    en: "The required volume uses an upper bound on Ocean KO model variance. The bound sits about 2.5–4.5× above the model's Monte-Carlo σ, so the distance can be 6–20× longer than typical for the model. These are conservative model estimates, without a calibrated uncertainty band.",
    ru: "Дистанция рассчитана по верхней границе дисперсии модели Ocean KO. Граница примерно в 2,5–4,5 раза выше модельной σ по Монте-Карло, поэтому дистанция может быть в 6–20 раз больше типичной для модели. Это консервативная оценка модели без калиброванного диапазона погрешности.",
  },
  "chart.convergence.bandWarning.oceanKo": {
    en: "Ocean KO uses an analytic upper bound on the model variance here, so the required distance is conservative. The bound sits about 2.5–4.5× above the model's Monte-Carlo σ, so the distance can be 6–20× longer than typical for the model. This is not a prediction of the exact variance of real tournaments.",
    ru: "Для Ocean KO здесь используется аналитическая верхняя граница дисперсии модели: дистанция оценена консервативно. Граница примерно в 2,5–4,5 раза выше модельной σ по Монте-Карло, поэтому дистанция может быть в 6–20 раз больше типичной для модели. Это не прогноз точной дисперсии реальных турниров.",
  },
  "demo.oceanKo": { en: "Ocean KO · GGPoker", ru: "Ocean KO · GGPoker" },
  "row.gameType.mystery": { en: "Mystery", ru: "Мистери" },
  "row.gameType.mysteryRoyale": {
    en: "GG Battle Royal",
    ru: "GG Battle Royal",
  },
  "row.bounty": { en: "KO %", ru: "Ноки %" },
  "row.brTier": { en: "GG Battle Royal tier", ru: "Уровень GG Battle Royal" },
  "shape.title": { en: "Finish shape", ru: "Форма распределения" },
  "shape.itmLabel": { en: "ITM rate %", ru: "ITM-ставка %" },
  "shape.rowFirst": { en: "P(1st)", ru: "P(1-е)" },
  "shape.rowTop3": { en: "P(top-3)", ru: "P(топ-3)" },
  "shape.rowFt": { en: "P(FT)", ru: "P(финалка)" },
  "shape.rowItm": { en: "P(ITM)", ru: "P(ITM)" },
  "shape.top3NeedsAnchor": {
    en: "P(top-3) can only be pinned together with P(1st) or P(FT).",
    ru: "P(топ-3) можно фиксировать только вместе с P(1-е) или P(финалка).",
  },
  "shape.lock": { en: "lock", ru: "фикс" },
  "shape.unlock": { en: "auto", ru: "авто" },
  "shape.autoPlaceholder": { en: "auto", ru: "авто" },
  "shape.target": { en: "Target EW:", ru: "Цель EW:" },
  "shape.current": { en: "Current EW:", ru: "Сейчас EW:" },
  "shape.autoFit": { en: "Auto-fit", ru: "Подогнать" },
  "shape.infeasible": {
    en: "This ROI is out of reach with these inputs. The row's notice in the schedule says why and how to fix it.",
    ru: "С такими вводными этот ROI недостижим. В строке расписания написано, почему и как это исправить.",
  },
  "shape.infeasibleHint": {
    en: "Gap between target and current expected winnings",
    ru: "Разрыв между целевым и текущим EW",
  },
  "shape.presetAuto": { en: "Auto (no ITM lock)", ru: "Авто (без фикс. ITM)" },
  "shape.presetNoSkill": { en: "No-skill (paid/N)", ru: "Нулевой скилл (paid/N)" },
  "shape.presetGrinder": { en: "Grinder (16% ITM)", ru: "Гриндер (16% ITM)" },
  "shape.presetCrusher": { en: "Crusher (18% ITM)", ru: "Крашер (18% ITM)" },
  "shape.presetCustom": { en: "Custom", ru: "Кастом" },
  "shape.blockedTitle": {
    en: "Can't run — blocked rows: {n}",
    ru: "Нельзя запустить — заблокировано строк: {n}",
  },
  "shape.rowBlocked.inconsistent-finish-locks": {
    en: "The finish locks don't fit together",
    ru: "Фиксации финишей несовместимы",
  },
  "shape.rowBlocked.pinned-itm": {
    en: "No finish shape at this ITM pays this ROI",
    ru: "При таком ITM ни одна форма финишей не даёт этот ROI",
  },
  "shape.rowBlocked.pinned-shells": {
    en: "These finish locks leave no finish shape that pays this ROI",
    ru: "С такими фиксациями финишей ни одна форма не даёт этот ROI",
  },
  "shape.rowBlocked.bounty-pool": {
    en: "The bounty pool can't pay the bounty EV this ROI needs, and the cash prizes can't make up the rest",
    ru: "Баунти-пула не хватает на EV баунти, нужный для этого ROI, а кеш не добирает остаток",
  },
  "shape.rowBlocked.fixed-shape": {
    en: "This finish model has a fixed shape, and the bounty pool can't pay the bounty EV the rest of this ROI needs",
    ru: "У этой модели финишей фиксированная форма распределения, а баунти-пула не хватает, чтобы добрать остаток ROI",
  },
  "shape.rowBlocked.fixed-shape-over": {
    en: "This finish model has a fixed shape that, with the bounty its wins guarantee, pays more than this ROI",
    ru: "У этой модели финишей фиксированная форма, и вместе с баунти, которое гарантируют победы, она даёт больше этого ROI",
  },
  "shape.rowBlocked.knockout-floor": {
    en: "The bounty this row's wins guarantee and the least cash at this ITM already pay more than this ROI",
    ru: "Баунти, которое гарантируют победы, и минимальный кеш при таком ITM уже дают больше этого ROI",
  },
  "shape.rowBlocked.model-saturation": {
    en: "The finish model can't be tuned to this ROI on this field and payout table",
    ru: "Модель финишей не выходит на этот ROI при таком поле и таблице выплат",
  },
  "shape.rowBlocked.atField": { en: "at a field of {n}", ru: "при размере поля {n}" },
  "shape.blockedGap": { en: "gap", ru: "разрыв" },
  "shape.fixClosest": { en: "Fit closest inputs", ru: "Подогнать вводные" },
  "shape.fixClosestStuck": {
    en: "No ROI passes the check for this row (for a Field-size range, at every size at once), with or without its finish locks and ITM, so nothing was changed. Change the payout, set the ITM by hand, or narrow the range.",
    ru: "Для этой строки ни один ROI не проходит проверку (для диапазона размеров поля — сразу на всех размерах) ни с её фиксациями финишей и ITM, ни без них, поэтому ничего не изменено. Смени выплаты, задай ITM вручную или сузь диапазон.",
  },
  "shape.fixAuto": { en: "Clear locks", ru: "Снять фиксации" },
  "shape.fixPreset": { en: "Grinder preset", ru: "Пресет «гриндер»" },
  "shape.fixAllClosest": {
    en: "Fit closest inputs",
    ru: "Подогнать вводные",
  },
  "run.jumpToReason": {
    en: "↑ to reason",
    ru: "↑ к причине",
  },
  "run.engineCrashed": {
    en: "Simulation engine failed to load — reload the page.",
    ru: "Движок симуляции не загрузился — перезагрузите страницу.",
  },
  "stat.sampleSupport": {
    en: "n ≈ {n} of {total}",
    ru: "n ≈ {n} из {total}",
  },
  "stat.sampleSupport.tip": {
    en: "How many simulated runs actually reached this percentile",
    ru: "Сколько симуляций реально дотянулись до этого процентиля",
  },
  "stat.sampleSupport.tip.thin": {
    en: "The rarest part of the distribution — these numbers are very noisy",
    ru: "Самая редкая часть распределения — числа очень шумные",
  },
  "sanity.title": {
    en: "Check settings",
    ru: "Проверь настройки",
  },
  "sanity.subtitle": {
    en: "The simulation can run, but these settings disable or distort some secondary metrics.",
    ru: "Симуляция запустится, но из-за этих настроек часть дополнительных метрик будет отключена или бесполезна.",
  },
  "sanity.tilt-fast-no-scale": {
    en: "Fast tilt has gain set but scale = 0 — tanh saturates instantly, so any non-zero drawdown jumps straight to the full ROI shift instead of ramping up.",
    ru: "У быстрого тильта задан gain, но scale = 0 — tanh насыщается моментально, поэтому любая просадка сразу даёт полный сдвиг ROI без плавного нарастания.",
  },
  "sanity.tilt-slow-no-threshold": {
    en: "Slow tilt has gain set but threshold ≤ 0 — the channel needs a positive threshold, so slow tilt is switched off and the run is the same as without it.",
    ru: "У медленного тильта задан gain, но threshold ≤ 0 — каналу нужен положительный порог, поэтому медленный тильт выключен и прогон такой же, как без него.",
  },
  "sanity.tilt-slow-no-min-duration": {
    en: "Slow tilt has gain set but its minimum duration rounds down to 0 tournaments — the channel needs at least 1, so slow tilt is switched off and the run is the same as without it.",
    ru: "У медленного тильта задан gain, но минимальная длительность округляется до 0 турниров — нужен минимум 1, поэтому медленный тильт выключен и прогон такой же, как без него.",
  },
  "sanity.session-noise-whole-run": {
    en: "Session shock or slow drift is on, but the whole run fits into one session. The session shock is drawn once per run and works as extra uncertainty about your ROI, and the drift takes a single step.",
    ru: "Включены шок сессии или медленный дрейф, но весь прогон умещается в одну сессию. Шок сессии выпадает один раз на прогон и работает как дополнительная неуверенность в ROI, а дрейф делает всего один шаг.",
  },
  "sanity.zero-bankroll": {
    en: "Bankroll is not set. Profit, ROI and variance still calculate normally, but bankroll risk metrics are skipped. Enter bankroll above if you want risk-of-ruin and required-bankroll estimates.",
    ru: "Банкролл не задан. Профит, ROI и дисперсия считаются нормально, но риск банкролла сейчас не считается. Введи банкролл сверху, если хочешь видеть риск разорения и сколько БР нужно.",
  },
  "sanity.empirical-too-few-buckets": {
    en: "Empirical model is active but the histogram has fewer than 50 buckets — resampling will be too coarse to be informative.",
    ru: "Включена эмпирическая модель, но в гистограмме меньше 50 корзин — ресэмплинг будет слишком грубым, чтобы быть полезным.",
  },
  "sanity.row-bounty-format-no-bounty": {
    en: "Row {row}: format is PKO / Mystery / Battle Royale, but bountyFraction = 0 — the bounty channel is silently off.",
    ru: "Ряд {row}: формат PKO / Mystery / Battle Royale, но bountyFraction = 0 — bounty-канал молча выключен.",
  },
  "sanity.row-mystery-no-variance": {
    en: "Row {row}: Mystery with mysteryBountyVariance = 0 — envelope size never varies, so the format collapses to plain PKO.",
    ru: "Ряд {row}: Mystery с mysteryBountyVariance = 0 — конверты не различаются по размеру, формат вырождается в обычный ПКО.",
  },
  "sanity.row-pko-heat-no-bounty": {
    en: "Row {row}: PKO heat is set but bountyFraction = 0 — heat reshapes the bounty distribution, so without a bounty channel it has no effect.",
    ru: "Ряд {row}: задан PKO heat, но bountyFraction = 0 — heat меняет форму распределения bounty, без bounty-канала эффект нулевой.",
  },
  "sanity.row-zero-count": {
    en: "Row {row}: count = 0 — the engine plays every row at least once per pass, so this row still runs once.",
    ru: "Ряд {row}: count = 0 — движок разыгрывает каждый ряд минимум один раз за проход, поэтому этот ряд всё равно сыграет один раз.",
  },
  "row.fixedItm": { en: "ITM %", ru: "ITM %" },
  "row.fixedItmHint": {
    en: "Pin the in-the-money rate at a constant value regardless of ROI. All skill concentrates WITHIN the cashed band — a grinder doesn't cash more often than a no-skill player, they just run deeper when they do. Default is the payout table's paid fraction (on a table where every paid place pays the same, such as winner-takes-all, a ticket satellite or heads-up with bounties, the ITM your ROI implies, unless the finish model ignores the ROI); edit the row if needed.",
    ru: "Фиксирует частоту попадания в призовые независимо от ROI. Скилл весь уходит ВНУТРЬ призовой зоны — гриндер попадает в деньги не чаще нулевого игрока, но бежит глубже. По умолчанию берется paid-фракция структуры выплат (а там, где все призовые места платят одинаково, как в winner-takes-all, сателлите с билетами или хедз-апе с баунти, — ITM, который следует из ROI, если модель финишей его не игнорирует); при необходимости отредактируй строку.",
  },
  "row.advanced": { en: "Advanced", ru: "Доп. параметры" },
  "row.fieldSize": { en: "Field size", ru: "Размер поля" },
  "row.fixed": { en: "Fixed", ru: "Фиксированное" },
  "row.uniformRange": { en: "Range", ru: "Диапазон" },
  "row.min": { en: "Min", ru: "Мин" },
  "row.max": { en: "Max", ru: "Макс" },
  "row.buckets": { en: "Variants", ru: "Вариантов" },
  "row.fieldHint": {
    en: "Sometimes the field is 400, sometimes 700. Pick a range and the sim will play a few different sizes so the swings reflect reality. The single-tournament EV preview shows the mean over those sizes. The payout ladder and AFS show the range midpoint.",
    ru: "Иногда поле 400, иногда 700. Задай диапазон — симулятор прогонит несколько размеров, и свинги будут ближе к реальности. Превью ЕВ одного турнира показывает среднее по этим размерам. Выплаты по местам и AFS показывают середину диапазона.",
  },
  "row.bountyHint": {
    en: "KO bounty as % of the buy-in. That chunk of every entry goes into the bounty pool instead of the regular prize pool, paid out as knockouts.",
    ru: "Баунти за вылет как % от бай-ина. Эта доля каждого входа уходит в баунти-пул вместо обычного призового и выдаётся за нокауты.",
  },
  "row.brRoi.title": {
    en: "Battle Royale regs often quote ROI with rakeback included. The row ROI field is pre-rakeback because global rakeback is added separately. With {rbPct} rakeback this adds {rbRoi}; current row {field} becomes {reported} reported ROI.",
    ru: "Реги Battle Royale часто называют ROI уже с рейкбеком. Поле ROI в строке хранит покерный ROI до рейкбека, потому что глобальный рейкбек добавляется отдельно. При RB {rbPct} это даёт {rbRoi}; текущие {field} в строке превращаются в {reported} reported ROI.",
  },
  "row.brRoi.short": {
    en: "incl. RB",
    ru: "с RB",
  },
  "row.brRoi.preset.low": {
    en: "{reported} total -> {field} field",
    ru: "{reported} итого -> {field} в поле",
  },
  "row.brRoi.preset.goodLow": {
    en: "{reported} good reg -> {field} field",
    ru: "{reported} хор. рег -> {field} в поле",
  },
  "row.brRoi.preset.goodHigh": {
    en: "{reported} good reg -> {field} field",
    ru: "{reported} хор. рег -> {field} в поле",
  },
  "row.brRoi.preset.top": {
    en: "{reported} top reg -> {field} field",
    ru: "{reported} топ -> {field} в поле",
  },
  "row.sitThrough": {
    en: "Sit through pay jumps",
    ru: "Играем мимо лесенки",
  },
  "row.sitThroughAgg": { en: "Aggression %", ru: "Агрессия %" },
  "row.sitThroughHint": {
    en: "You refuse to fold your way into mincashes and play for stacks instead. EV-preserving: probability mass on bottom-half paid places is shifted — some into deeper finishes (weighted by prize), the rest into busts. Total ROI is unchanged; variance goes up because mincashes stop absorbing bad runs.",
    ru: "Игрок отказывается паркинговаться в мин-кеш и играет за стек. EV не меняется: часть вероятности из нижней половины призовых уходит наверх (пропорционально призу), остаток — в вылеты до денег. ROI остаётся тем же, но дисперсия растёт — мин-кеши больше не гасят плохие раны.",
  },
  "row.mystery": { en: "Mystery bounty σ²", ru: "Mystery bounty σ²" },
  "row.mysteryHint": {
    en: "Per-KO lognormal variance on the bounty value. 0 = flat bounties. 0.5–1 = moderate mystery skew. 1.5+ = GG-style jackpot distribution (occasional huge, mostly tiny). Mean is preserved, only variance is reshaped.",
    ru: "Дисперсия лог-нормального разброса на ценность одной выбитой головы. 0 = плоские баунти. 0.5–1 = умеренный mystery-скью. 1.5+ = как у GG (редкие крупные, в основном мелкие). Среднее сохраняется — меняется только дисперсия.",
  },
  // Controls panel
  "controls.scheduleRepeats": {
    en: "Tournaments per sample",
    ru: "Турниров в сэмпле",
  },
  "controls.samples": { en: "Simulations", ru: "Симуляций" },
  "controls.memoryHint": {
    en: "Projected memory ≈ {gb} GB while building results — the tab may run out of memory. Lower Simulations to stay safe.",
    ru: "Прогноз памяти ≈ {gb} ГБ на сборке результата — вкладке может не хватить памяти. Уменьшите число симуляций.",
  },
  "controls.memoryHintBasic": {
    en: "Projected memory ≈ {gb} GB while building results — the tab may run out of memory. Lower the number of tournaments to stay safe.",
    ru: "Прогноз памяти ≈ {gb} ГБ на сборке результата — вкладке может не хватить памяти. Уменьшите число турниров.",
  },
  "controls.bankroll": { en: "Bankroll", ru: "Банкролл" },
  "controls.bankroll.toAbi": { en: "Switch to ABI multiples", ru: "Переключить на ABI" },
  "controls.bankroll.toUsd": { en: "Switch to dollars", ru: "Переключить на доллары" },
  "controls.compareMode": { en: "Twin-run mode", ru: "Режим сравнения" },
  "controls.compareMode.random": {
    en: "Two random runs (same model)",
    ru: "Два рандомных рана (одна модель)",
  },
  "controls.compareMode.primedope": {
    en: "Ours vs PrimeDope (same seed)",
    ru: "Наш vs PrimeDope (один сид)",
  },
  "twin.runA": { en: "Run A", ru: "Ран A" },
  "twin.runB": { en: "Run B", ru: "Ран B" },
  "twin.runA.cap": {
    en: "First random sample of your schedule.",
    ru: "Первая случайная выборка по расписанию.",
  },
  "twin.runB.cap": {
    en: "Second random sample — same model, different seed.",
    ru: "Вторая случайная выборка — та же модель, другой сид.",
  },
  "controls.finishModel": { en: "Skill model", ru: "Модель скилла" },
  "controls.finishModel.referenceShape": {
    en: "Reference shape — ROI not calibrated",
    ru: "Эталонная форма — ROI не калибруется",
  },
  "controls.alphaOverride": {
    en: "Skill sharpness (optional)",
    ru: "Жёсткость кривой скилла (опц.)",
  },
  "controls.alphaPlaceholder": { en: "auto", ru: "авто" },
  "controls.seed": {
    en: "Sample variant",
    ru: "Вариант выборки",
  },
  "controls.newSeed": { en: "🎲 new seed", ru: "🎲 новый сид" },
  "controls.newSeed.hint": {
    en: "Run reuses the current seed so edits are comparable; draw a new one to see a different random sample.",
    ru: "Запуск использует текущий сид, чтобы правки были сравнимы; возьмите новый, чтобы увидеть другую случайную выборку.",
  },
  "controls.roiStdErr": {
    en: "Uncertainty about your true ROI",
    ru: "Неуверенность в своём ROI",
  },
  "controls.roiShockPerTourney": {
    en: "Field strength varies tourney-to-tourney",
    ru: "Сила поля меняется от турнира к турниру",
  },
  "controls.section.skill": { en: "Skill model", ru: "Модель скилла" },
  "controls.expandAdvanced": {
    en: "Show advanced options",
    ru: "Показать продвинутые настройки",
  },
  "controls.collapseAdvanced": {
    en: "Hide advanced options",
    ru: "Скрыть продвинутые настройки",
  },

  // ---- model preset selector ----
  "preset.label": { en: "Model preset", ru: "Пресет модели" },
  "preset.primedope.label": { en: "Like PrimeDope", ru: "Как на PrimeDope" },
  "preset.primedope.tagline": {
    en: "Uses PrimeDope's core distribution assumptions: every paid place is equally likely once you cash, so skill only shifts how often you cash — not how deep you run. The app still keeps ROI on the full buy-in+rake cost basis. Here only so you can see how much PrimeDope-style math understates the real swings.",
    ru: "Использует ключевые допущения PrimeDope: внутри призовых все места равновероятны, поэтому скилл влияет только на частоту попаданий в деньги — но не на глубину прохода. ROI всё равно считается на честной базе полной стоимости buy-in+rake. Нужен только чтобы увидеть, насколько PrimeDope-стиль занижает реальные колебания.",
  },
  "preset.naive.label": { en: "Standard mode", ru: "Стандартный режим" },
  "preset.naive.tagline": {
    en: "Fixes the overall cash-in rate set by your settings, but distributes prize places according to your ROI — most of your edge lands as deeper finishes instead of being spread evenly across the paid pool. No additional noise.",
    ru: "Общий % попаданий в призы фиксирован и соответствует настройкам, но сами места внутри призовых распределены в соответствии с ROI — большая часть скилла реализуется в глубоких финишах, а не размазывается равномерно по всем призовым. Без дополнительного шума.",
  },
  "preset.realisticSolo.label": {
    en: "Solo player, real life",
    ru: "Одиночный игрок, как в жизни",
  },
  "preset.realisticSolo.tagline": {
    en: "Adds uncertainty about your true ROI, per-tournament ROI noise, a shock for each session of 50 tournaments, slow drift and a mild fast tilt: while you are below your best point of the last 250 tournaments your ROI drops by up to 2 pp, by half of that about 70 buy-ins down. On a 1,000-player schedule at +10% ROI the runs average about 0.9 pp of ROI below the expected profit over 1,000, 10,000 or 50,000 tournaments, at any stake; bigger fields swing more, so it is about 0.8 pp at 500 players and 1.2 pp at 3,000.",
    ru: "Добавляет неуверенность в истинном ROI, шум ROI на каждый турнир, шок на каждую сессию из 50 турниров, медленный дрейф и мягкий быстрый тильт: пока ты ниже своей лучшей точки за последние 250 турниров, ROI падает максимум на 2 пп, а на половину этого — примерно при минусе в 70 бай-инов. На расписании с полем 1 000 игроков и ROI +10% средний результат прогонов ниже ожидаемого профита примерно на 0,9 пп ROI — и за 1 000, и за 10 000, и за 50 000 турниров, на любых лимитах; на больших полях дисперсия выше, поэтому на полях в 500 игроков это около 0,8 пп, а в 3 000 — около 1,2 пп.",
  },
  "preset.steadyReg.label": { en: "Steady regular", ru: "Стабильный регуляр" },
  "preset.steadyReg.tagline": {
    en: "Less noise than the solo profile: structured ROI noise with a shock for each session of 50 tournaments, and a slow tilt that fires only on long, deep swings, counted against your expected-profit line over the last 1,000 tournaments. After 500 tournaments straight more than 600 buy-ins below your best point of the last 1,000 tournaments on that line, your ROI drops by 5 pp until that gap is down to half; 500 tournaments straight more than 600 buy-ins above your lowest point of the same stretch lift it by 5 pp the same way. Those points move with the last 1,000 tournaments, so a tilt usually ends when the one it started from drops out of them rather than because the swing turned back, typically after 400 to 500 tournaments. How often it fires depends on the field size and on your ROI, not on the stake or the distance: at +10% ROI a 1,000-player regular spends about 1% of a run tilted and a 3,000-player regular 6–7%, over 10,000 tournaments as over 100,000, and at 3,000 players it is about 3.5% at −10% ROI and 12% at +30%. It never fires in the first 500 tournaments and rarely in the first 1,000. At these field sizes upswings come faster than drawdowns, so the runs average slightly above the expected profit: about 0.2 pp of ROI for the 3,000-player regular and 0.05 pp for the 1,000-player one.",
    ru: "Менее шумный профиль, чем у одиночного игрока: ROI-шум с шоком на каждую сессию из 50 турниров и медленный тильт, который включается только на длинных и глубоких качелях, отсчитанных от линии ожидаемого профита за последние 1 000 турниров. После 500 турниров подряд глубже 600 бай-инов под лучшей точкой последних 1 000 турниров относительно этой линии ROI падает на 5 пп, пока этот разрыв не сократится вдвое; 500 турниров подряд выше 600 бай-инов над самой низкой точкой того же отрезка так же поднимают его на 5 пп. Эти точки сдвигаются вместе с последними 1 000 турниров, поэтому тильт, как правило, заканчивается, когда точка, от которой он начался, выпадает из этого отрезка, а не потому, что качели развернулись, и длится 400–500 турниров. Как часто он срабатывает, зависит от размера поля и от твоего ROI, но не от лимита и не от дистанции: при ROI +10% регуляр на полях в 1 000 игроков проводит в тильте около 1% дистанции, а регуляр на полях в 3 000 — 6–7%, и за 10 000 турниров, и за 100 000; на полях в 3 000 при ROI −10% это около 3,5%, а при +30% — около 12%. В первые 500 турниров он не срабатывает вовсе, а в первой тысяче — редко. На таких полях апстрики набираются быстрее, чем даунстрики, поэтому средний результат прогонов чуть выше ожидаемого профита: примерно на 0,2 пп ROI у регуляра на полях в 3 000 и на 0,05 пп — на полях в 1 000.",
  },
  "controls.compareLabel": {
    en: "Compare with PrimeDope",
    ru: "Сравнить с PrimeDope",
  },
  "controls.compareHint": {
    en: "Runs a second simulation with the same seed using the PrimeDope-equivalent payout model. Two result columns plus a diff row.",
    ru: "Делает второй ран с тем же зерном, но с моделью выплат как на сайте PrimeDope. Показывает две колонки результатов и строку с разницей.",
  },
  "controls.run": { en: "Run simulation", ru: "Запустить" },
  "controls.stop": { en: "Stop", ru: "Остановить" },
  "controls.remaining": { en: "remaining", ru: "осталось" },
  "controls.starting": { en: "warming up…", ru: "разгоняемся…" },
  "controls.finishing": { en: "wrapping up…", ru: "завершаем…" },
  "controls.stage.simulating": { en: "simulating", ru: "считаем руки" },
  "controls.stage.stats": { en: "crunching stats", ru: "считаем статистику" },
  "controls.stage.envelopes": { en: "sorting envelopes", ru: "сортируем огибающие" },
  "controls.stage.streaks": { en: "ranking streaks", ru: "ранжируем стрики" },
  "controls.stage.convergence": { en: "finishing up", ru: "последние штрихи" },
  "controls.progress": {
    en: "Simulation progress",
    ru: "Прогресс симуляции",
  },
  "controls.done.label": { en: "Done", ru: "Готово" },
  "controls.done.seeBelow": { en: "See full results", ru: "Смотреть ниже" },
  "controls.done.profit": { en: "Avg profit", ru: "Средний профит" },
  "controls.done.upChance": { en: "Up chance", ru: "Шанс в плюс" },
  "controls.done.ruin": { en: "Ruin risk", ru: "Риск разорения" },
  "controls.done.worstDD": { en: "Drawdown p99", ru: "Просадка p99" },
  "controls.done.dryStreak": { en: "Longest cashless", ru: "Без ИТМ, макс" },
  "controls.totalTourneys": {
    en: "tournaments/sample",
    ru: "турниров в сэмпле",
  },
  "controls.uploadCSV": { en: "Upload CSV…", ru: "Загрузить CSV…" },
  "controls.empHint": {
    en: "Paste or upload finishing positions, one per line. We build a histogram and resample from it.",
    ru: "Вставь или загрузи финишные места, по одному в строку. Из них собирается гистограмма и идёт ресэмплинг.",
  },
  "controls.empFileError": {
    en: "Failed to read file",
    ru: "Не удалось прочитать файл",
  },
  // Results — stat labels
  "stat.expectedProfit": { en: "Expected profit", ru: "Ожидаемый профит" },
  "stat.expectedProfit.beforeTilt": { en: "Expected profit before tilt", ru: "Ожидаемый профит без тильта" },
  "stat.expectedProfit.tiltNote": {
    en: "A tilt channel is on: it shifts a run's ROI with its swings, so this figure is the expectation before tilt and the MC mean is what the runs actually averaged.",
    ru: "Включён тильт: он сдвигает ROI рана вслед за его свингами, поэтому эта цифра — ожидание без тильта, а MC-среднее — то, что раны дали на самом деле.",
  },
  "stat.expectedProfit.sub": {
    en: "range: {min} → {max}",
    ru: "разброс: {min} → {max}",
  },
  "stat.expectedProfit.fixedShape": {
    en: "The finish shape is fixed (a fixed-shape model or a pinned α) and does not follow the ROI typed into the rows, so this figure comes from the shape itself: expected ROI {roi}. In rows with bounties the bounty share still closes the gap to the typed ROI.",
    ru: "Форма мест фиксирована (модель с готовой формой или закреплённая α) и не подстраивается под ROI из строк, поэтому эта цифра берётся из самой формы: ожидаемый ROI {roi}. В строках с баунти разницу до введённого ROI по-прежнему закрывает баунти.",
  },
  "stat.range.spread": { en: "Range", ru: "Разброс" },
  "stat.range.from": { en: "From", ru: "От" },
  "stat.range.to": { en: "To", ru: "До" },
  "stat.range.pointEv": { en: "Point = EV", ru: "Точка = EV" },
  "stat.range.pointHint": {
    en: "The dot shows where the current expected value sits between the low and high ends of this simulated range.",
    ru: "Точка показывает, где текущий ожидаемый профит находится между нижней и верхней границей этого симулированного диапазона.",
  },
  "stat.expectedProfit.tip": {
    en: "Analytical EV (expected payout − full entry cost × entries). Actual MC mean: {mean} · ROI {roi} · median {median}.",
    ru: "Аналитическое EV (ожидаемая выплата − полная стоимость входов). Фактическое MC-среднее: {mean} · ROI {roi} · медиана {median}.",
  },
  "stat.probProfit.sub": {
    en: "{n} {_tournament} to reach ±5% ROI",
    ru: "{n} {_tournament} до точного ROI ±5%",
  },
  "stat.probProfit.neverBusted": {
    en: "{p} without ever busting",
    ru: "{p} ни разу не слив банкролл",
  },
  "stat.probProfit.tip": {
    en: "Share of simulated runs that end the schedule in profit. A run that hits −bankroll mid-way still counts if it finishes up: the engine flags the bust and keeps playing, as if you could reload and continue. With a bankroll set, the sub-line shows the stricter share that finished up without ever busting.",
    ru: "Доля симулированных прогонов, закончивших расписание в плюсе. Прогон, который по пути ушёл в −банкролл, всё равно считается, если финиширует в плюсе: движок отмечает разорение и продолжает играть, как будто можно докупить и продолжить. При заданном банкролле подстрока показывает более строгую долю — в плюсе и ни разу не слив банкролл.",
  },
  "stat.probProfit.outcome": {
    en: "Sample finish",
    ru: "Финиш сэмпла",
  },
  "stat.probProfit.outcome.down": {
    en: "Not up",
    ru: "Не в плюсе",
  },
  "stat.probProfit.outcome.up": {
    en: "In profit",
    ru: "В плюсе",
  },
  "stat.riskOfRuin.horizon": {
    en: "within {n} {_tournament} (one sample)",
    ru: "горизонт: {n} {_tournament} (один сэмпл)",
  },
  "stat.riskOfRuin.sub": {
    en: "chance your bankroll streaks to zero",
    ru: "шанс стрикануть весь банкролл",
  },
  "stat.riskOfRuin.tip": {
    en: "For 1% RoR → need bankroll ≥ {br1}. For 5% RoR → need bankroll ≥ {br5}.",
    ru: "Для 1% риска разорения нужен БР ≥ {br1}. Для 5% — БР ≥ {br5}.",
  },
  "stat.riskOfRuin.scale": {
    en: "Current risk",
    ru: "Текущий риск",
  },
  "stat.riskOfRuin.scale.point": {
    en: "Risk",
    ru: "Риск",
  },
  "stat.riskOfRuin.scale.safe": {
    en: "0% risk",
    ru: "0% риск",
  },
  "stat.riskOfRuin.scale.danger": {
    en: "100% risk",
    ru: "100% риск",
  },
  "stat.riskOfRuin.scale.hint": {
    en: "The dot shows the current risk of ruin on a 0–100% scale. The bankroll thresholds below show how much bankroll is needed to get down to about 5% and 1% risk.",
    ru: "Точка показывает текущий риск разорения на шкале 0–100%. Пороги БР ниже показывают, сколько банкролла нужно, чтобы опуститься примерно до 5% и 1% риска.",
  },
  "stat.riskOfRuin.range.from": {
    en: "5% risk",
    ru: "5% риск",
  },
  "stat.riskOfRuin.range.to": {
    en: "1% risk",
    ru: "1% риск",
  },
  "stat.ddWorst": { en: "Deepest drawdown", ru: "Максимальная просадка" },
  "stat.ddWorst.tip": {
    en: "Deepest peak-to-trough across all samples. Shown in $, ABIs, and the longest flat stretch (tournaments between equal profit points) of that same worst run.",
    ru: "Самая глубокая просадка от пика ко дну по всем сэмплам. Показана в $, ABI и самым длинным откатом (турниры между равными точками профита) того же худшего прогона.",
  },
  "stat.probProfit": { en: "Chance to be up", ru: "Шанс выйти в плюс" },
  "stat.riskOfRuin": { en: "Bankroll bust risk", ru: "Риск слить банкролл" },
  "stat.sharpe": { en: "Profit / volatility", ru: "Профит / волатильность" },
  "stat.sortino": { en: "Profit / downside", ru: "Профит / просадка" },
  "stat.kellyBR.tip": {
    en: "Kelly-optimal bankroll: ABI sits in the growth-maximizing fraction. Less = ruin risk, more = idle capital.",
    ru: "Оптимальный по Келли банкролл: ABI укладывается в долю, максимизирующую лог-рост. Меньше — риск, больше — деньги простаивают.",
  },
  "statGroup.drawdowns": { en: "Drawdowns", ru: "Просадки" },
  "statGroup.streaks": { en: "Streaks & recovery", ru: "Серии и отыгрыш" },
  "stat.ddMedian": { en: "Typical drawdown", ru: "Типичная просадка" },
  "stat.ddMedian.tip": {
    en: "Median deepest drawdown — half the futures swing less, half swing more. Robust to outliers.",
    ru: "Медиана самой глубокой просадки — половина мягче, половина жёстче. Устойчива к выбросам.",
  },
  "stat.ddP95": { en: "Drawdown in worst 5%", ru: "Просадка в худших 5%" },
  "stat.ddP95.tip": {
    en: "95th percentile: 1 in 20 runs drops at least this far from a peak. Not rare — plan for it.",
    ru: "95-й перцентиль: 1 из 20 ранов проваливается минимум настолько. Не редкость — закладывай в план.",
  },
  "stat.ddP99": { en: "Drawdown in worst 1%", ru: "Просадка в худшем 1%" },
  "stat.ddP99.tip": {
    en: "99th percentile — the 1-in-100 nightmare. Rare but real; kills unprepared bankrolls.",
    ru: "99-й перцентиль — кошмар «1 из 100». Редко, но случается; уносит неподготовленные банкроллы.",
  },
  "stat.recoveryMedian": { en: "Typical recovery", ru: "Типичный отыгрыш" },
  "stat.recoveryMedian.tip": {
    en: "Median tournaments needed to climb from the bottom of the deepest drawdown back to the prior peak. Excludes samples that never recover.",
    ru: "Медиана турниров на подъём со дна самой глубокой просадки к прежнему пику. Без невосстановившихся сэмплов.",
  },
  "stat.recoveryP90": { en: "Long recovery", ru: "Долгий отыгрыш" },
  "stat.recoveryP90.tip": {
    en: "90th percentile: 1 in 10 climbs back takes at least this many tourneys. Excludes samples that never recover.",
    ru: "90-й перцентиль: 1 из 10 восстановлений занимает минимум столько турниров. Без невосстановившихся сэмплов.",
  },
  "stat.recoveryUnrecovered": { en: "Never recovered", ru: "Не восстановились" },
  "stat.recoveryUnrecovered.tip": {
    en: "Share of samples that, after the bottom of their deepest drawdown, never got back to the peak it started from before the distance ended. A run that recovered, set a new high and finished a little under it is not counted.",
    ru: "Доля сэмплов, которые после дна своей самой глубокой просадки до конца дистанции так и не вернулись к пику, с которого она началась. Сэмпл, который отыгрался, обновил максимум и закончил чуть ниже него, сюда не входит.",
  },
  "stat.cashlessMean": { en: "Avg max no-ITM streak", ru: "Средняя макс. серия без ITM" },
  "stat.cashlessMean.tip": {
    en: "Average of each sample's longest no-ITM stretch. This is the local cold-streak metric to compare with table feel, not the full-sample peak-to-trough drawdown.",
    ru: "Среднее по самым длинным сериям без ITM в каждом сэмпле. Это локальный холодный стрик для сравнения с ощущением поля, а не полная просадка от пика до дна.",
  },
  "stat.cashlessWorst": { en: "Max no-ITM streak", ru: "Макс. серия без ITM" },
  "stat.cashlessWorst.tip": {
    en: "Longest run of tourneys with zero ITM — worst case across samples. The cold streak that tests nerves.",
    ru: "Самая длинная серия турниров без ИТМ — худший случай по сэмплам. Холодный стрик, который проверяет нервы.",
  },
  "stat.longestBE": { en: "Avg worst flatline", ru: "Средний худший откат" },
  "stat.longestBE.tip": {
    en: "Average across runs of the worst break-even streak in each run — the single longest horizontal chord on the profit curve where the path left a level and later returned.",
    ru: "Среднее по ранам от самого длинного стрика в ноль внутри каждого рана — то есть от максимального горизонтального отрезка, где кривая ушла с уровня и потом на него вернулась.",
  },
  "stat.avgBEStreak": { en: "Avg flatline", ru: "Средний откат" },
  "stat.avgBEStreak.tip": {
    en: "Average break-even streak length across every point on the profit curve: from each point, how far ahead does the path first return to the same Y? Averaged across all starting points and runs.",
    ru: "Средняя длина стрика в ноль по всем точкам кривой профита: от каждой точки — через сколько турниров кривая впервые вернётся на тот же уровень по Y? Среднее по всем стартовым точкам и ранам.",
  },
  "stat.bankrollOff": {
    en: "set a bankroll to compute",
    ru: "укажи банкролл, чтобы посчитать",
  },
  "stat.skew": { en: "Profit tilt", ru: "Перекос профита" },
  "stat.kurt": { en: "Tail fatness", ru: "Толщина хвостов" },
  "stat.kelly": { en: "Kelly fraction", ru: "Доля по Келли" },
  "stat.kellyBR": { en: "Kelly BR", ru: "БР по Келли" },
  "stat.logG": { en: "BR growth rate", ru: "Темп роста БР" },

  // Results — advanced diagnostics (shape & Kelly)
  "advStats.title": {
    en: "Snapshot · distribution shape & Kelly",
    ru: "Снимок · форма распределения и Келли",
  },
  "advStats.unit.perDistance": {
    en: "ratio, per full distance",
    ru: "коэффициент, на всю дистанцию",
  },
  "advStats.unit.g1": { en: "G1, dimensionless", ru: "G1, безразмерно" },
  "advStats.unit.excess": {
    en: "excess, 0 = normal",
    ru: "избыточный, 0 = нормальное",
  },
  "advStats.unit.kellyShare": {
    en: "buy-in ÷ Kelly bankroll",
    ru: "бай-ин ÷ банкролл Келли",
  },
  "advStats.unit.kellyBr": { en: "$, from σ²/μ", ru: "$, из σ²/μ" },
  "advStats.unit.logPerDistance": {
    en: "E[ln growth], per full distance",
    ru: "E[ln роста], на всю дистанцию",
  },
  "advStats.na.negEv": { en: "n/a — not +EV", ru: "н/д — не в плюсе" },
  "stat.sigma": { en: "Profit σ", ru: "σ профита" },
  "advStats.unit.sigma": { en: "$, per full distance", ru: "$, на всю дистанцию" },
  "stat.sigma.tip": {
    en: "Standard deviation of final profit over one full simulated distance. On a heavy tail the ± after it is one standard error of this σ, computed from the kurtosis of the simulated profits: an order of magnitude, since that kurtosis is itself noisy when a few rare big scores carry the variance. The normal-theory formula understates that error many times over on jackpot formats (Ocean KO, Mystery, Battle Royale).",
    ru: "Стандартное отклонение итогового профита за одну полную симулированную дистанцию. При тяжёлом хвосте рядом стоит ± — одна стандартная ошибка самой σ, посчитанная по куртозису симулированных профитов. Это порядок величины: когда дисперсию задают несколько редких крупных заносов, сам куртозис шумный. Формула для нормального распределения занижает эту ошибку в разы на форматах с джекпотами (Ocean KO, Mystery, Battle Royale).",
  },
  "advStats.heavyTail.badge": {
    en: "unstable · heavy tail",
    ru: "неустойчиво · тяжёлый хвост",
  },
  "advStats.heavyTail.tip": {
    en: "Heavy right tail: σ² here is set by a few rare big scores, so this figure can move several-fold between seeds. Read it as an order of magnitude, not a target. The bankroll from the simulated paths (the ruin rows) is the stable one.",
    ru: "Тяжёлый правый хвост: σ² задают несколько редких крупных заносов, поэтому цифра может меняться в разы от сида к сиду. Это порядок величины, а не ориентир. Устойчив банкролл по симулированным путям (строки про разорение).",
  },
  "pd.report.heavyTail": {
    en: "overstated on heavy tails",
    ru: "завышено при тяжёлом хвосте",
  },
  "advStats.rowKelly": {
    en: "Per-row Kelly — fraction · bankroll",
    ru: "Келли по строкам — доля · банкролл",
  },
  "advStats.rowKelly.tip": {
    en: "Kelly for one row, evaluated on that row's own slot distribution: fraction = row buy-in ÷ row Kelly bankroll (σ²/μ of the row). Rows that are not +EV show a dash.",
    ru: "Келли по строке считается на её собственном распределении: доля = бай-ин строки ÷ банкролл Келли строки (σ²/μ строки). Строки не в плюсе показывают прочерк.",
  },
  "stat.sharpe.tip": {
    en: "Mean profit ÷ standard deviation of profit over one full simulated distance (all rows × schedule repeats). Not annualised, not per tournament — it grows with distance, so only compare runs of equal length.",
    ru: "Средний профит ÷ стандартное отклонение профита за одну полную симулированную дистанцию (все строки × повторы расписания). Не годовой и не на турнир — растёт с дистанцией, так что сравнивай только раны одинаковой длины.",
  },
  "stat.sortino.tip": {
    en: "Same as Sharpe, but the denominator counts losses only: √(Σ min(profit, 0)² / samples). Upside never penalises the score. Per full simulated distance.",
    ru: "То же, что Sharpe, но в знаменателе только минусы: √(Σ min(профит, 0)² / сэмплов). Плюсовые исходы не штрафуют оценку. За полную симулированную дистанцию.",
  },
  "stat.skew.tip": {
    en: "Bias-corrected sample skewness (G1) of final profit. 0 = symmetric, positive = a long right tail of big scores, negative = a long left tail.",
    ru: "Несмещённая выборочная асимметрия (G1) итогового профита. 0 — симметрия, плюс — длинный правый хвост больших заносов, минус — длинный левый хвост.",
  },
  "stat.kurt.tip": {
    en: "EXCESS kurtosis (G2) of final profit: 0 = normal-shaped tails, positive = fatter tails than a bell curve, so extreme stretches happen more often than a Gaussian bankroll formula assumes.",
    ru: "ИЗБЫТОЧНЫЙ эксцесс (G2) итогового профита: 0 — хвосты как у нормального распределения, плюс — хвосты толще колокола, экстремальные отрезки случаются чаще, чем предполагает гауссова формула банкролла.",
  },
  "stat.kelly.tip": {
    en: "The schedule's total buy-in as a share of the Kelly-optimal bankroll B* = σ²/μ. Dimensionless: 0.05 means the whole distance stakes 5% of a Kelly roll. Undefined unless the schedule is +EV.",
    ru: "Суммарный бай-ин расписания как доля оптимального по Келли банкролла B* = σ²/μ. Безразмерно: 0.05 — вся дистанция ставит 5% от ролла по Келли. Не определено, если расписание не в плюсе.",
  },
  "stat.logG.tip": {
    en: "Expected ln(1 + profit / bankroll) over the full distance — the quantity Kelly maximises. Positive = the roll compounds, negative = this schedule shrinks it even at positive EV. Ruin samples are floored at ln(0.01).",
    ru: "Ожидаемый ln(1 + профит / банкролл) за всю дистанцию — величина, которую максимизирует Келли. Плюс — банкролл растёт, минус — расписание его съедает даже при плюсовом EV. Сэмплы с разорением ограничены снизу ln(0.01).",
  },

  // Results — charts
  "chart.satellite": {
    en: "Satellite — tickets won per session",
    ru: "Сателлит — билеты за сессию",
  },
  "chart.satellite.sub": {
    en: "Ticket-cliff payouts make bankroll trajectory a step function — show the seat distribution instead",
    ru: "У плоских выплат траектория банкролла — ступенчатая; вместо неё показываем распределение числа билетов",
  },
  "chart.satellite.hist": {
    en: "Seats won per session",
    ru: "Выиграно билетов за сессию",
  },
  "chart.satellite.note": {
    en: "Every cash pays the same ticket — ordering above the cash line is irrelevant. Shots per seat = 1 / cash rate.",
    ru: "Каждый кеш — один и тот же билет, место в деньгах ни на что не влияет. Шансы на билет = 1 / cash rate.",
  },
  "chart.satellite.mixedNote": {
    en: "Hybrid schedule — this card summarises only the satellite row(s); the $ trajectory above mixes it with the rest of the schedule.",
    ru: "Гибридное расписание — эта карточка показывает только сателлитные строки; долларовая траектория выше смешивает их с остальным.",
  },
  "sat.kpi.expectedSeats": { en: "E[seats]", ru: "Ожидаемые билеты" },
  "sat.kpi.cashRate": { en: "Cash rate", ru: "Частота кэша" },
  "sat.kpi.shotsPerSeat": { en: "Shots per seat", ru: "Попыток на билет" },
  "sat.kpi.netPerSession": { en: "Net / session", ru: "Нетто / сессия" },
  "sat.kpi.seatPrice": { en: "Seat price", ru: "Цена билета" },
  "sat.kpi.seats": { en: "Seats", ru: "Мест" },
  "sat.perSession": { en: "tourneys / session", ru: "турниров в сессии" },
  "chart.trajectory": {
    en: "Plausible run spread",
    ru: "График разброса возможных ранов",
  },
  "chart.trajectory.ours.cap": {
    en: "Skill in deep finishes — honest swings.",
    ru: "Скилл в глубоких финишах — честные колебания.",
  },
  "chart.trajectory.ours.cap.naive": {
    en: "Deep-finish skill model, clean baseline.",
    ru: "Модель глубоких финишей, чистый базовый ран.",
  },
  "chart.trajectory.ours.cap.realisticSolo": {
    en: "Deep-finish skill + realistic solo-player noise.",
    ru: "Глубокие финиши + реалистичный шум одиночного игрока.",
  },
  "chart.trajectory.ours.cap.steadyReg": {
    en: "Deep-finish skill + disciplined-reg slow-tilt profile.",
    ru: "Глубокие финиши + slow-tilt профиль дисциплинированного регуляра.",
  },
  "chart.trajectory.ours.cap.custom": {
    en: "Your hand-tuned model.",
    ru: "Твоя ручная настройка модели.",
  },
  "chart.trajectory.ours.cap.pdPreset": {
    en: "Our skill model on the same seed as the PrimeDope pane — only the model differs.",
    ru: "Наша модель скилла на том же сиде, что и панель PrimeDope — отличается только модель.",
  },
  "chart.trajectory.ours.cap.pdPresetNoKo": {
    en: "Our skill model on the same seed as the PrimeDope pane, with the bounties that pane has stripped — the model and the bounties both differ.",
    ru: "Наша модель скилла на том же сиде, что и панель PrimeDope, но с ноками, которых в той панели нет — отличаются и модель, и ноки.",
  },
  "chart.trajectory.theirs.cap": {
    en: "Min-cash as likely as 1st place — swings understated.",
    ru: "Мин-кэш равновероятен с 1-м местом — колебания занижены.",
  },
  "chart.trajectory.noKoLabel": {
    en: "PrimeDope · bounties off",
    ru: "PrimeDope · без ноков",
  },
  "chart.overlay.freezeouts": {
    en: "PrimeDope, no bounties",
    ru: "PrimeDope без ноков",
  },
  "stat.pd.badge.freezeouts": {
    en: "PD · NO KO",
    ru: "PD · БЕЗ НОКОВ",
  },
  "stat.pd.badge.ours": {
    en: "OURS",
    ru: "НАША",
  },
  "chart.trajectory.noKoCap": {
    en: "PrimeDope's model on the same schedule with every bounty stripped: the model and the bounties both differ from the other pane.",
    ru: "Модель PrimeDope на том же расписании, но со срезанными ноками: от соседней панели отличаются и модель, и ноки.",
  },
  "chart.hideJackpots": {
    en: "hide jackpots",
    ru: "скрыть джекпоты",
  },
  "chart.hideJackpots.share": {
    en: "{pct} of runs",
    ru: "{pct} прогонов",
  },
  "chart.hideJackpots.title": {
    en: "Hide mystery / mystery-royale runs that drew an envelope ≥ 100× the mean. In this run that is {pct} of samples. The longer the distance, the larger that share, and the average of the remaining runs sits below the true EV. The filter starts on only when it hides 5% of runs or fewer. It reshapes the charts only — the scalar stats (mean, max, VaR, skew) still count ALL samples. On the trajectory the upper bands, the mean and the best run are rebuilt from the ~1000 stored hi-res paths; the worst lines and, while 5% of runs or fewer are hidden, the lower band edges keep their full-sample values.",
    ru: "Скрыть mystery / mystery-royale раны, где вытянулся конверт ≥ 100× от среднего. В этом прогоне таких {pct} сэмплов. Чем длиннее дистанция, тем их больше, а среднее оставшихся ниже честного EV. По умолчанию фильтр включён, только если скрывает не больше 5% прогонов. Он меняет только графики: скалярные статы (среднее, макс, VaR, скос) считаются по ВСЕМ сэмплам. На траектории верхние границы, среднее и лучший ран пересобираются из ~1000 сохранённых hi-res путей; линии худшего и, пока скрыто не больше 5% прогонов, нижние границы интервалов остаются по всем сэмплам.",
  },
  "chart.trajectory.withRakeback": {
    en: "RB in chart",
    ru: "РБ в графике",
  },
  "chart.stats.withRakeback": {
    en: "RB in stats",
    ru: "РБ в статах",
  },
  "chart.dist.withRakeback": {
    en: "RB in histograms",
    ru: "РБ в гистограммах",
  },
  "chart.recomputing": {
    en: "recomputing…",
    ru: "пересчёт…",
  },
  "chart.trajectory.withRakeback.title": {
    en: "Show the trajectory with rakeback applied (all sampled runs, EV, percentile bands and best/worst shift up by the deterministic RB curve). Uncheck to see the game-only view — exposes drawdowns, bust probability, and time-above-zero as they'd be without the RB cushion.",
    ru: "Показывать траекторию с учётом рейкбэка (все семплированные раны, EV, перцентильные полосы и best/worst сдвигаются вверх на детерминированную кривую РБ). Отключи — увидишь чистый game-only: стрики, вероятность разорения и время под нулём без РБ-подушки.",
  },
  "chart.rakeback.profitOnly.title": {
    en: "Include rakeback in profit. This switch does not change drawdown depth, streak duration or the risk of losing the bankroll.",
    ru: "Учитывать рейкбэк в профите. Этот переключатель не меняет глубину просадок, длину стриков и риск потери банкролла.",
  },
  "chart.trajectory.overlay": {
    en: "Overlay PrimeDope on the left",
    ru: "Наложить PrimeDope слева",
  },
  "chart.trajectory.overlayHint": {
    en: "Show PrimeDope's mean + best/worst runs over our chart so the gap is unmistakable",
    ru: "Показать средний, лучший и худший раны PrimeDope поверх нашего графика — разница видна сразу",
  },
  "chart.trajectory.overlayNoKo": {
    en: "Overlay PrimeDope without bounties",
    ru: "Наложить PrimeDope без ноков",
  },
  "chart.trajectory.overlayNoKoHint": {
    en: "Overlay the mean and extremes of the right pane (PrimeDope's model, bounties stripped) on the left chart",
    ru: "Наложить среднее и экстремумы правой панели (модель PrimeDope, ноки срезаны) на левый график",
  },
  "chart.trajectory.pdPayouts": {
    en: "PD payout curves",
    ru: "Пейауты ПД",
  },
  "chart.trajectory.pdPayouts.hint": {
    en: "PD payout curves.\n\nSource: lifted from primedope.com's Tournament Variance Calculator — we ran their tool with 1000-player fields across 10-20% ITM presets, recorded the per-place % of pool, and rebuilt the same family locally (src/lib/sim/pdCurves.ts).\n\nShape: top-heavy but not crazy — 1st place ≈18-25% of pool, 2nd ≈13-15%, flat tail down to min-cash ≈1.5× buy-in. Paid spots ≈ round(0.15 × field). The curve family matches PD; this UI comparison still keeps our full-cost ROI basis unless a diagnostic script opts into PD-style EV.\n\nUncheck to run PD's math (finish model + rake quirk) on YOUR row's real payout table instead.",
    ru: "Пейауты ПД.\n\nИсточник: сняты с primedope.com Tournament Variance Calculator — прогоняли их калькулятор на полях в 1000 игроков по пресетам 10-20% ITM, записывали % пула на место и восстановили ту же семью у себя (src/lib/sim/pdCurves.ts).\n\nФорма: top-heavy, но не зверь — 1 место ≈18-25% пула, 2 ≈13-15%, плоский хвост до мин-кэша ≈1.5×БИ. Платных мест ≈ round(0.15 × поле). Семья кривых совпадает с PD; UI-сравнение всё равно держит нашу честную ROI-базу от полной стоимости, если только диагностический скрипт не включает PD-style EV.\n\nСнимите галку — прогнать математику ПД (финиш-модель + рейк-квирк) на РЕАЛЬНОЙ таблице выплат вашего турнира.",
  },
  "chart.trajectory.pdFinishModel": {
    en: "PD finish model",
    ru: "Финиш-модель ПД",
  },
  "chart.trajectory.pdFinishModel.hint": {
    en: "PD finish model: binary-ITM, uniform-over-paid. Every paid place is equally likely; below min-cash everyone busts identically.\n\nChance of each place as a multiple of 1/1000 (1000 players, 150 paid, +20% ROI target):\n  Place   Our α-model   PD model\n  1st     ~1.7× base    ~1.4× base\n  10th    ~1.2× base    ~1.4× base\n  75th    ~1.0× base    ~1.4× base\n  150th   ~0.9× base    ~1.4× base\n  151+    ~1.0× base    ~0.9× base, no prize\n\nOur model tilts skill toward deep finishes (α calibrated from real results), so the same EV produces more top-heavy variance. PD's flat model cashes ≈22% of the time here; ours keeps the row's own ITM (15% here: the paid share, unless the row or the global ITM target sets another) and reaches the same EV with noticeably wider tails.\n\nUncheck to substitute our α-model into PD's pass (keeping their payouts + rake quirk) — isolates exactly how much the finish distribution contributes to the gap. Where the row's ITM cannot pay its ROI in PD's pass (PD's payout table, pool and rake), that row is solved again with a free ITM, without its finish locks and top-heaviness, and plays that solution when it comes closer to the ROI.",
    ru: "Финиш-модель ПД: бинарная ITM, равномерно по платным местам. Каждое платное место равновероятно; вне мин-кэша — все одинаково вылетают.\n\nШанс каждого места в долях от 1/1000 (1000 игроков, 150 в деньгах, целевой ROI +20%):\n  Место   Наша α-модель   Модель ПД\n  1       ~1.7× базы       ~1.4× базы\n  10      ~1.2× базы       ~1.4× базы\n  75      ~1.0× базы       ~1.4× базы\n  150     ~0.9× базы       ~1.4× базы\n  151+    ~1.0× базы       ~0.9× базы, без приза\n\nНаша модель тянет скилл в глубокие финиши (α откалиброван по реальным результатам), поэтому при том же EV разброс более top-heavy. Плоская модель ПД здесь попадает в деньги в ≈22% случаев; наша держит собственный ITM строки (здесь 15%: доля платных мест, если строка или глобальный ITM не задают другой) и при том же EV даёт заметно более широкие хвосты.\n\nСнимите галку — подставить нашу α-модель в прогон ПД (оставив их пейауты и рейк-квирк), чтобы увидеть вклад именно финиш-распределения в разрыв. Если в прогоне ПД (его таблица выплат, пул и рейк) ITM строки не может дать её ROI, строка решается заново со свободным ITM, без фиксации финишей и без настройки топ-хеви, и играет это решение, когда оно ближе к ROI.",
  },
  "chart.trajectory.pdRakeMath": {
    en: "PD rake math",
    ru: "Рейк-арифметика ПД",
  },
  "chart.trajectory.pdRakeMath.hint": {
    en: "PD rake quirk (their §7): variance is driven by the POST-rake prize pool. In this comparison the EV target stays pinned to the same full-cost ROI as the left chart.\n\nExample — $100 + $9 rake, 1000 entrants, player ROI +20%:\n  EV target in both panes = 0.20 × $109 = $21.80\n\nBut SD differs:\n  Our SD scales with the $100 × 1000 prize pool (the $9 rake is paid on top and never enters it)\n  PD  SD scales with a $91 × 1000 pool (the buy-in less the rake share)\n  → with this toggle on, PD's SD comes out ≈5% lower on this row than with it off (≈10% once rake is $20)\n\nConsequence: crank rake up to $20 and PD's simulated SD keeps dropping while EV stays pinned. This toggle isolates that coupling alone.\n\nUncheck to use the pre-rake pool in PD's pass.",
    ru: "Квирк рейка ПД (их §7): дисперсия считается от ПОСТ-рейкового призового пула. В этом сравнении EV-таргет закреплён тем же ROI от полной стоимости, что и левый график.\n\nПример — $100 + $9 рейк, 1000 участников, ROI игрока +20%:\n  EV-таргет в обеих панелях = 0.20 × $109 = $21.80\n\nНо SD разная:\n  Наша SD считается от призового пула $100 × 1000 (рейк $9 платится сверху и в пул не попадает)\n  SD ПД  считается от пула $91 × 1000 (бай-ин минус доля рейка)\n  → с этой галкой SD ПД на этой строке выходит ≈5% ниже, чем без неё (при рейке $20 — уже ≈10%)\n\nСледствие: подними рейк до $20 — у ПД симулированная SD будет падать, а EV останется закреплённым. Эта галка изолирует только этот эффект.\n\nСнимите галку — использовать пре-рейковый пул в прогоне ПД.",
  },
  "chart.dist": { en: "Distribution of final profit", ru: "Распределение итогового профита" },
  "chart.ddDist": { en: "What streaks look like", ru: "Какие стрики бывают" },
  "chart.ddDist.sub": {
    en: "Distribution of the worst downstreak per sample across all runs",
    ru: "Распределение самого глубокого даунстрика по всем сэмплам",
  },
  "chart.longestBE": { en: "Breakeven stretches", ru: "Игра в ноль" },
  "chart.longestBE.sub": {
    en: "Longest horizontal chord of the profit graph — bouncing around without net progress",
    ru: "Самый длинный горизонтальный отрезок между двумя точками графика с одинаковым Y",
  },
  "chart.longestBE.tip": {"en":"For each starting checkpoint in each run, measure the longest horizontal chord of the profit curve: how far apart two points at the same profit level are. X is chord length in tournaments; Y counts these checkpoint observations across all runs. A run contributes multiple observations, not just its longest chord.","ru":"Для каждой начальной контрольной точки каждого рана измеряется самый длинный горизонтальный отрезок графика: расстояние между двумя точками на одном уровне профита. X — длина в турнирах; Y — число таких наблюдений по всем ранам. Один ран даёт несколько наблюдений, а не только свой максимальный отрезок."},
  "chart.longestCashless": { en: "Cashless streaks", ru: "Серии без ИТМ" },
  "chart.longestCashless.sub": {
    en: "How often and how long you grind without landing a cash",
    ru: "Как часто и как долго длятся серии без захода в призы",
  },
  "chart.longestCashless.rbNote": {
    en: "Independent of rakeback — counts ITM events, not profit.",
    ru: "Не зависит от рейкбэка — считает заходы в ИТМ, не профит.",
  },
  "chart.longestCashless.tip": {"en":"A cashless streak is a consecutive sequence of tournaments without a paid finish (place ≥ paidCount). It ends at the next ITM finish. X is streak length in tournaments; Y counts every such streak across all samples, not only each sample’s maximum.","ru":"Критерий: серия — это непрерывная последовательность турниров без попадания в призовую часть (place ≥ paidCount). Заканчивается на первом же ITM.\n\nПо X — длина серии в турнирах, по Y — сколько таких серий встретилось во всех сэмплах суммарно: все серии, а не только максимумы по сэмплу."},
  "chart.recovery": { en: "Recovery length", ru: "Отмазка" },
  "chart.recovery.sub": {
    en: "How many tournaments it takes to climb from the bottom back to the pre-streak peak",
    ru: "Сколько турниров уходит на то, чтобы со дна вернуться к прежнему пику",
  },
  "chart.recovery.tip": {"en":"For each sample, find its deepest peak-to-trough drawdown. Recovery is the number of tournaments from that trough until profit first regains the previous peak. Samples that do not recover before the schedule ends are excluded from this chart and reported separately.","ru":"Для каждого сэмпла находим самую глубокую просадку от пика до дна. Отмазка — количество турниров от её дна до первого возвращения профита на предыдущий максимум. Сэмплы, которые не восстановились к концу расписания, не входят в этот график и показаны отдельно."},
  "chart.recovery.unrecovered": {
    en: "{pct} of runs never recovered by end of schedule (not shown above)",
    ru: "{pct} ранов не восстановились до конца расписания (не показано на графике)",
  },
  "chart.legend.pdOverlay": {
    en: "Dashed: PrimeDope comparison",
    ru: "Пунктир: PrimeDope-сравнение",
  },
  "chart.legend.noKoOverlay": {
    en: "Dashed: PrimeDope's model, schedule without bounties",
    ru: "Пунктир: модель PrimeDope, расписание без нокаутов",
  },
  "chart.legend.genericOverlay": {
    en: "Dashed: second chart overlaid",
    ru: "Пунктир: второй график, наложенный на текущий",
  },
  "chart.traj.runStats": { en: "run stats", ru: "статы рана" },
  "chart.traj.abi": { en: "ABI", ru: "ABI" },
  "chart.traj.finalProfit": { en: "final profit", ru: "итоговый профит" },
  "chart.traj.maxDD": { en: "max drawdown", ru: "макс. просадка" },
  "chart.traj.longestLosing": { en: "longest streak", ru: "макс. серия спада" },
  "chart.traj.longestBE": { en: "longest below-peak run", ru: "ниже пика (макс.)" },
  "chart.traj.tourneys": { en: "t", ru: "т" },
  "chart.traj.ddDuration": {
    en: "lasted {n} {_tournament}",
    ru: "длилась {n} {_tournament}",
  },
  // Kind labels — shown in the tooltip header to explain what kind of line the user is hovering.
  "chart.traj.kind.mean": {
    en: "average across all simulated runs",
    ru: "среднее по всем симулированным ранам",
  },
  "chart.traj.kind.band": {
    en: "boundary of the percentile interval",
    ru: "граница интервала разброса",
  },
  "chart.traj.band.side.lower": {
    en: "lower edge",
    ru: "нижняя граница",
  },
  "chart.traj.band.side.upper": {
    en: "upper edge",
    ru: "верхняя граница",
  },
  "chart.traj.band.title": {
    en: "{coverage} interval · {side}",
    ru: "{coverage} интервал · {side}",
  },
  "chart.traj.kind.bestReal": {
    en: "the luckiest single simulated run",
    ru: "самый удачливый симулированный ран",
  },
  "chart.traj.kind.bestAgg": {
    en: "highest point any run reached at each moment",
    ru: "максимум среди всех ранов в каждой точке",
  },
  "chart.traj.kind.worstReal": {
    en: "the unluckiest single simulated run",
    ru: "самый неудачливый симулированный ран",
  },
  "chart.traj.kind.worstAgg": {
    en: "lowest point any run reached at each moment",
    ru: "минимум среди всех ранов в каждой точке",
  },
  "chart.traj.kind.path": {
    en: "one individual simulated run",
    ru: "один симулированный ран",
  },
  "chart.traj.kind.ref": {
    en: "reference line for the expected ROI",
    ru: "опорная линия ожидаемого ROI",
  },
  "chart.traj.runLabel": { en: "Run {n}", ru: "Ран {n}" },
  "chart.traj.line.zero": { en: "Zero profit", ru: "Нулевой профит" },
  "chart.traj.line.evBeforeTilt": { en: "EV before tilt", ru: "EV без тильта" },
  "chart.traj.hoverHint.peak": {
    en: "peak",
    ru: "пик",
  },
  "chart.traj.hoverHint.maxDd": {
    en: "max drawdown",
    ru: "макс. просадка",
  },
  "chart.traj.hoverHint.band": {
    en: "interval edges",
    ru: "границы интервалов",
  },
  "chart.traj.extreme.realBest": {
    en: "real best run",
    ru: "реал лучший ран",
  },
  "chart.traj.extreme.realWorst": {
    en: "real worst run",
    ru: "реал худший ран",
  },
  "chart.traj.extreme.aggBest": {
    en: "aggregated best",
    ru: "агрег. лучший",
  },
  "chart.traj.extreme.aggWorst": {
    en: "aggregated worst",
    ru: "агрег. худший",
  },
  // Likelihood strings — explain the probability context of the hovered line.
  "chart.traj.likelihood.median": {
    en: "half of runs are above this line, half are below",
    ru: "половина ранов выше этой линии, половина ниже",
  },
  "chart.traj.likelihood.below": {
    en: "about {pct}% of runs end up below this line",
    ru: "примерно {pct}% ранов оказываются ниже этой линии",
  },
  "chart.traj.likelihood.above": {
    en: "about {pct}% of runs end up above this line",
    ru: "примерно {pct}% ранов оказываются выше этой линии",
  },
  "chart.traj.likelihood.bestAgg": {
    en: "highest point any run reached at this moment",
    ru: "максимум среди всех ранов в этой точке",
  },
  "chart.traj.likelihood.worstAgg": {
    en: "lowest point any run reached at this moment",
    ru: "минимум среди всех ранов в этой точке",
  },
  "chart.traj.likelihood.bestReal": {
    en: "the luckiest of all the simulated runs",
    ru: "самый удачный из всех симулированных ранов",
  },
  "chart.traj.likelihood.worstReal": {
    en: "the unluckiest of all the simulated runs",
    ru: "самый неудачный из всех симулированных ранов",
  },
  "chart.traj.zoomHint": {
    en: "drag across X to zoom · double-click resets",
    ru: "протяни по X для зума · двойной клик сбрасывает",
  },
  "chart.traj.legend.ev": {
    en: "EV",
    ru: "EV",
  },
  "chart.traj.legend.evBeforeTilt": {
    en: "EV before tilt · MC mean {mean}",
    ru: "EV без тильта · MC-среднее {mean}",
  },
  "chart.traj.legend.runs": {
    en: "{n} {_run}",
    ru: "{n} {_run}",
  },
  "chart.traj.legend.bands": {
    en: "70 / 95 / 99.7% intervals",
    ru: "интервалы 70 / 95 / 99.7%",
  },
  "chart.traj.legend.extremes": {
    en: "best / worst",
    ru: "лучший / худший",
  },
  "chart.traj.legend.overlay": {
    en: "dashed: {label}",
    ru: "пунктир: {label}",
  },
  "chart.traj.resetZoom": {
    en: "reset zoom",
    ru: "сброс зума",
  },
  "hist.tooltip.range": { en: "range", ru: "диапазон" },
  "hist.tooltip.share": { en: "share of runs", ru: "доля ранов" },
  "hist.tooltip.count": { en: "samples", ru: "сэмплов" },
  "hist.legend.ours": { en: "our model", ru: "наша модель" },
  "hist.tooltip.cumulative": { en: "at or below", ru: "до этого уровня" },
  "hist.tooltip.overflow": {
    en: "incl. overflow (heavy-tail clip)",
    ru: "с учётом хвоста (обрезан)",
  },
  "chart.convergence": { en: "ROI convergence", ru: "Сходимость ROI" },
  "chart.convergence.sub": {
    en: "How much volume you need before your observed ROI usually sits near the true ROI",
    ru: "Какой объём нужен, чтобы наблюдаемый ROI обычно держался рядом с истинным",
  },
  "convergence.skewNote": {
    en: "Volumes use a symmetric normal approximation. Real MTT results are right-skewed, so for tight targets or small samples the true band is mildly asymmetric — read these as a ballpark.",
    ru: "Объёмы считаются в симметрично-нормальном приближении. Реальные MTT-результаты скошены вправо, поэтому для тесных таргетов и малых выборок настоящая полоса слегка асимметрична — это ориентир, не точное число.",
  },
  "chart.convergence.noiseCaveat": {
    en: "Skill-uncertainty / shock / tilt channels are on. This σ comes from a clean baseline that excludes them, so real convergence takes more volume than shown — treat these numbers as an optimistic floor.",
    ru: "Включены каналы неопределённости скилла / шоков / тильта. Эта σ взята из чистого базлайна без них, поэтому реальная сходимость требует большего объёма — считай эти числа оптимистичным минимумом.",
  },
  "chart.convergence.col.target": { en: "ROI range", ru: "Диапазон ROI" },
  "chart.convergence.col.tourneys": { en: "Tournaments", ru: "Турниров" },
  "chart.convergence.col.fields": { en: "Full fields", ru: "Полных полей" },
  "chart.convergence.col.fields.title": {
    en: "The same volume counted in whole fields: tournaments ÷ average field size. 10× means you played as many entries as ten complete fields hold.",
    ru: "Тот же объём, но в целых полях: турниры ÷ средний размер поля. 10× значит, что сыграно столько входов, сколько вмещают десять полных полей.",
  },
  "chart.convergence.ci.title": {
    en: "Confidence level for the ± band. At {ci} % the normal quantile is z = {z}.",
    ru: "Уровень доверия для ± полосы. При {ci} % квантиль нормального распределения z = {z}.",
  },
  "chart.convergence.afs.lockedBR": {
    en: "Fixed at 18 for Battle Royale — the lobby is always 18-max, so AFS doesn't change across buy-in tiers",
    ru: "Зафиксирован на 18 для Батл Рояля — лобби всегда 18-max, AFS не меняется между бай-ин тирами",
  },
  "chart.convergence.rake": { en: "rake", ru: "рейк" },
  "chart.convergence.rake.title": {
    en: "Room rake — fraction of buy-in taken per entry. σ is recompiled at the chosen rake. Higher rake compresses σ in ROI units (same $-variance spread over a bigger cost basis) and also scales the RB→ROI conversion, since RB is expressed as a fraction of rake.",
    ru: "Рейк — доля бай-ина, которую забирает рум с каждого входа. σ пересчитывается при выбранном рейке. Рост рейка сжимает σ в ROI-единицах (та же $-дисперсия, но делится на больший бай-ин+рейк) и одновременно меняет перевод РБ в ROI, ведь РБ задаётся в % от рейка.",
  },
  "chart.convergence.roi.invariant": {
    en: "Hidden here: this fit is ROI-invariant, so moving ROI would not change the table.",
    ru: "Скрыто здесь: этот fit не зависит от ROI, поэтому ползунок не менял бы таблицу.",
  },
  "chart.convergence.format.freeze": { en: "Freeze", ru: "Фриз" },
  "chart.convergence.format.pko": { en: "PKO", ru: "ПКО" },
  "chart.convergence.format.mystery": { en: "Mystery", ru: "Мистери" },
  "chart.convergence.format.mystery-royale": {
    en: "GG Battle Royal",
    ru: "GG Battle Royal",
  },
  "chart.convergence.format.mix": { en: "Mix", ru: "Микс" },
  "chart.convergence.reset": {
    en: "Reset to {value}",
    ru: "Сбросить к {value}",
  },
  "chart.convergence.reset.clamped": {
    en: "Reset to {value} (your schedule has {raw}, outside this card's range)",
    ru: "Сбросить к {value} (в расписании {raw} — вне диапазона этой карточки)",
  },
  "chart.convergence.format.exact": {
    en: "Schedule",
    ru: "Расписание",
  },
  "proveEdge.title": {
    en: "Volume needed to verify a chosen ROI",
    ru: "Сколько сыграть, чтобы проверить выбранный ROI",
  },
  "proveEdge.question": {
    en: "«if the player is really +X% long term, how much volume proves it?»",
    ru: "«если игрок реально имеет +X% на дистанции, сколько нужно сыграть, чтобы это было видно?»",
  },
  "proveEdge.intro": {
    en: "This block does not ask whether the player is simply above zero in any possible sense. It tests a concrete assumption: suppose the player's long-term ROI in this format is +X% after fees. How many tournaments are needed before that +X% is hard to confuse with ordinary variance?",
    ru: "Этот блок не спрашивает, плюсовой ли игрок вообще хоть чуть-чуть. Он проверяет конкретную гипотезу: допустим, долгосрочный ROI игрока в этом формате после комиссии равен +X%. Сколько турниров нужно, чтобы такой +X% было трудно спутать с обычной дисперсией?",
  },
  "proveEdge.guide.settings.title": {
    en: "1. Inputs",
    ru: "1. Вводные",
  },
  "proveEdge.guide.settings.body": {
    en: "Choose the tournament type, field size, fee, and the ROI hypothesis you want to test.",
    ru: "Выбери тип турнира, размер поля, комиссию и ROI-гипотезу, которую хочешь проверить.",
  },
  "proveEdge.guide.current.title": {
    en: "2. Tested ROI",
    ru: "2. Проверяемый ROI",
  },
  "proveEdge.guide.current.body": {
    en: "The highlighted row is the chosen long-term ROI, for example +20%.",
    ru: "Желтая строка — выбранный долгосрочный ROI игрока, например +20%.",
  },
  "proveEdge.guide.answer.title": {
    en: "3. Answer",
    ru: "3. Ответ",
  },
  "proveEdge.guide.answer.body": {
    en: "The table says how many tournaments are needed for a result at that ROI to clear the confidence bar over 0% with the chosen probability: at 95%, in 95 cases out of 100. That chance is a normal-curve estimate, and tournament results are skewed, so the real chance can differ from it. On Freeze, PKO and Mystery it holds to within about 2 points from 90% up; near 50% a winning ROI can clear much less often than chosen, and a losing one more often. On Battle Royale and Ocean KO, where rare jackpots carry most of σ, the gap depends on the edge and goes either way; below 90% it can reach tens of points.",
    ru: "Таблица показывает, сколько турниров нужно, чтобы результат с этим ROI прошёл порог уверенности над нулём с выбранной вероятностью: при 95% — в 95 случаях из 100. Эта вероятность посчитана в нормальном приближении, а результаты турниров скошены, поэтому настоящая вероятность может от неё отличаться. На Фризе, ПКО и Мистери от 90% и выше она точна примерно в пределах 2 пунктов; около 50% плюсовой ROI может проходить порог заметно реже выбранного, а минусовой — чаще. В Battle Royale и Ocean KO, где основную часть σ дают редкие джекпоты, расхождение зависит от перевеса и бывает в обе стороны; ниже 90% оно может доходить до десятков пунктов.",
  },
  "proveEdge.format.label": { en: "Tournament type", ru: "Тип турнира" },
  "proveEdge.label.fieldSize": { en: "Field size", ru: "Размер поля" },
  "proveEdge.label.rake": { en: "Fee %", ru: "Комиссия %" },
  "proveEdge.label.confidence": { en: "Confidence %", ru: "Уверенность %" },
  "proveEdge.label.yourRoi": { en: "Tested ROI %", ru: "Проверяемый ROI %" },
  "proveEdge.afs.lockedBR": {
    en: "Battle Royale always has 18 players, so field size is locked.",
    ru: "В Battle Royale всегда 18 игроков, поэтому размер поля зафиксирован.",
  },
  "proveEdge.anchor.prefix": {
    en: "Current answer:",
    ru: "Ответ по выбранному ROI:",
  },
  "proveEdge.anchor.body": {
    en: "if the player's long-term ROI is {roi}, you need about {tourneys} tournaments to be {power}% likely to see the result clear the {ci}% confidence bar over zero. That is roughly {fields} full fields of {afs} players.",
    ru: "если долгосрочный ROI игрока равен {roi}, ориентир по дистанции — {tourneys} турниров: тогда с вероятностью {power}% результат пройдёт порог {ci}%-й уверенности и оторвётся от нуля. Это около {fields} полных полей по {afs} игроков.",
  },
  "proveEdge.col.roi": {
    en: "If long-term ROI is",
    ru: "Если долгосрочный ROI",
  },
  "proveEdge.col.tourneys": { en: "Play this many", ru: "Нужно сыграть" },
  "proveEdge.col.fields": { en: "Full fields", ru: "Полных полей" },
  "proveEdge.footnote.banded": {
    en: "The range is how far the analytic σ sits from the engine's Monte Carlo. It does not cover the gap between the model and real play. Near 0% ROI the required volume explodes, because a tiny positive result is almost indistinguishable from normal tournament variance.",
    ru: "Диапазон — это расхождение расчётной σ с Монте-Карло движка. Разницу между моделью и реальной игрой он не покрывает. Рядом с 0% нужный объём резко растёт, потому что маленький плюс почти неотличим от обычной турнирной дисперсии.",
  },
  "proveEdge.footnote.point": {
    en: "Point estimate only: the current field size or ROI is outside the validated model zone, so the range is hidden. Use the number as a rough planning estimate.",
    ru: "Показана только точка: текущий размер поля или ROI выходит за проверенную зону модели, поэтому диапазон скрыт. Используй число как грубый ориентир по дистанции.",
  },
  "proveEdge.outOfBox.single": {
    en: "Current settings are outside the zone where the model has a verified range. The estimate is still useful as a ballpark, but the uncertainty band is hidden.",
    ru: "Текущие настройки вне зоны, где у модели проверен диапазон. Оценка все еще полезна как ориентир, но полоса неопределенности скрыта.",
  },
  "proveEdge.outOfBox.exact": {
    en: "At least one schedule row is outside the verified model zone, so the schedule estimate is shown without a range.",
    ru: "Минимум одна строка расписания вне проверенной зоны модели, поэтому оценка по расписанию показана без диапазона.",
  },
  "proveEdge.noiseCaveat": {
    en: "Skill-uncertainty / shock / tilt channels are on. The σ here comes from a clean baseline that excludes them, so the real volume to prove an edge is higher than shown — treat these numbers as an optimistic floor.",
    ru: "Включены каналы неопределённости скилла / шоков / тильта. σ здесь взята из чистого базлайна без них, поэтому реальный объём для доказательства эджа больше показанного — считай эти числа оптимистичным минимумом.",
  },
  "proveEdge.schedule.sigmaHeld": {
    en: "Schedule mode holds σ at the schedule's own ROI for every row, so a higher hypothetical ROI needs more volume than shown (its σ is heavier) and a lower one needs less. The single-format tabs recompute σ for each ROI.",
    ru: "В режиме расписания σ берётся при собственном ROI расписания для всех строк, поэтому для более высокого гипотетического ROI нужен больший объём, чем в таблице (его σ тяжелее), а для более низкого — меньший. Вкладки отдельных форматов пересчитывают σ под каждый ROI.",
  },
  "proveEdge.row.pointOnly": {
    en: "No range for this row: its ROI is outside the validated model zone, so only the point estimate is shown.",
    ru: "Для этой строки нет диапазона: её ROI вне проверенной зоны модели, поэтому показана только точка.",
  },
  "proveEdge.row.unreachable": {
    en: "Out of reach at this field size, fee and ITM: the row cannot be tuned to this ROI (Run would block it), so no volume is shown.",
    ru: "Недостижимо при таком поле, комиссии и ITM: строку нельзя настроить на этот ROI (запуск её не пропустит), поэтому дистанция не показана.",
  },
  "proveEdge.unreachable": {
    en: "A long-term ROI of {roi} is out of reach at this field size, fee and ITM: the row cannot be tuned to it, and Run would block such a row. No volume is shown for it.",
    ru: "Долгосрочный ROI {roi} недостижим при таком размере поля, комиссии и ITM: строку нельзя на него настроить, и запуск такую строку не пропустит. Дистанция для него не показана.",
  },
  "proveEdge.schedule.empty": {
    en: "Schedule mode needs at least one row above. Add a row or choose a single tournament type.",
    ru: "Режиму Расписание нужна хотя бы одна строка выше. Добавь строку или выбери отдельный тип турнира.",
  },
  "proveEdge.schedule.effective": {
    en: "From schedule",
    ru: "По расписанию",
  },
  "proveEdge.schedule.field": {
    en: "field",
    ru: "поле",
  },
  "proveEdge.schedule.roi": {
    en: "ROI",
    ru: "ROI",
  },
  "proveEdge.schedule.noise": {
    en: "noise",
    ru: "шум",
  },
  "proveEdge.showLosing": {
    en: "Show losing ROI rows too",
    ru: "Показать и минусовые строки",
  },
  "proveEdge.pending": {
    en: "Recalculating for this field size…",
    ru: "Пересчитываю под этот размер поля…",
  },
  "chart.convergence.mode.hint": {
    en: "Averaged: generic planning mode. Freeze, PKO, Mystery, and Battle Royale compile the default single row of that format at the chosen controls (the same σ as in Schedule mode); the width of the range comes from calibrating that σ against the engine's Monte Carlo. Mix weights are shares of tournaments in the synthetic mix. Schedule: compiles the real rows and aggregates per-row dollar variance, field variability, payout shape, rake, and bounty structure into one schedule-aware σ_ROI.",
    ru: "Усреднённо: общий planning-режим. Фриз, ПКО, Мистери и Battle Royale считают σ через runtime-компиляцию строки этого формата по умолчанию на выбранных контролах (та же σ, что в режиме Расписание); ширина диапазона взята из сверки этой σ с Монте-Карло движка. В Миксе веса означают долю турниров в синтетическом миксе. Расписание: компилирует реальные строки и агрегирует долларовую дисперсию по строкам, field variability, payout-shape, рейк и bounty-структуру в один schedule-aware σ_ROI.",
  },
  "chart.convergence.exact.breakdown": {
    en: "Variance contribution per row",
    ru: "Вклад рядов в дисперсию",
  },
  "chart.convergence.exact.pointOnly": {
    en: "Schedule mode is point-only: CI still changes the confidence target, and 'AFS played' uses the compiled mean field of the schedule:",
    ru: "Режим Расписание даёт точечную оценку: CI по-прежнему меняет доверительность, а «Сыграно AFS» считается по скомпилированному среднему полю расписания:",
  },
  "chart.convergence.exact.bandedBox": {
    en: "Every row is inside the zone its format's range was calibrated on — schedule shows a numeric ±range weighted by per-row variance contribution. AFS played uses the compiled mean field:",
    ru: "Все строки внутри зоны, на которой откалиброван диапазон их формата, — расписание показывает численный ±диапазон, взвешенный по вкладам в дисперсию. «Сыграно AFS» считается по скомпилированному среднему полю:",
  },
  "chart.convergence.exact.rowCol.row": { en: "Row", ru: "Ряд" },
  "chart.convergence.exact.rowCol.afs": { en: "AFS", ru: "AFS" },
  "chart.convergence.exact.rowCol.roi": { en: "ROI", ru: "ROI" },
  "chart.convergence.exact.rowCol.fmt": { en: "Format", ru: "Формат" },
  "chart.convergence.exact.rowCol.share": { en: "Spend %", ru: "Доля затрат" },
  "chart.convergence.exact.rowCol.varShare": { en: "σ² share", ru: "Доля σ²" },
  "chart.convergence.synthetic.hint": {
    en: "Synthetic what-if — not your schedule",
    ru: "Синтетический what-if — не ваше расписание",
  },
  "chart.convergence.mix.note": {
    en: "Mix weights are shares of tournaments in the synthetic mix, not dollar-risk shares.",
    ru: "Веса в Миксе — это доли турниров в синтетическом миксе, а не доли долларового риска.",
  },
  "chart.convergence.bandWarning.outsideFitBox": {
    en: "Current AFS / ROI sits outside the zone where the range was checked against the engine's Monte Carlo (freeze, PKO and Mystery: field {afsMin}–{afsMax}, ROI {roiMin}..{roiMax}; Battle Royale: field fixed at {brAfs}, ROI {brRoiMin}..{brRoiMax}). The point is still the engine's own number, but the ± range would be extrapolation here, so it's hidden.",
    ru: "Текущие AFS / ROI вне зоны, где диапазон сверен с Монте-Карло движка (фриз, ПКО и Мистери: поле {afsMin}–{afsMax}, ROI {roiMin}..{roiMax}; Battle Royale: поле строго {brAfs}, ROI {brRoiMin}..{brRoiMax}). Точка по-прежнему посчитана самим движком, но ± диапазон здесь был бы экстраполяцией, поэтому его скрыли.",
  },
  "chart.convergence.unreachable": {
    en: "The chosen ROI is out of reach at this field size, fee and ITM: the row cannot be tuned to it, and Run would block such a row. The distances are not shown.",
    ru: "Выбранный ROI недостижим при таком размере поля, комиссии и ITM: строку нельзя на него настроить, и запуск такую строку не пропустит. Дистанции не показаны.",
  },
  "chart.convergence.bandNote": {
    en: "The range is how far the analytic σ sits from the engine's Monte Carlo. It does not cover the gap between the model and real play.",
    ru: "Диапазон — расхождение расчётной σ с Монте-Карло движка. Разницу между моделью и реальной игрой он не покрывает.",
  },
  "chart.convergence.brTicket": {
    en: "σ for a {ticket} ticket (18-max Battle Royale). Other tickets can differ; Schedule mode uses your own rows.",
    ru: "σ для билета {ticket} (Battle Royale, 18-max). У других билетов она может отличаться; режим «Расписание» считает по вашим строкам.",
  },
  "chart.convergence.brTicket.band": {
    en: "Battle Royale: the range was measured on a {ticket} ticket only.",
    ru: "Battle Royale: диапазон сверен только на билете {ticket}.",
  },
  "chart.convergence.assumptions.summary": {
    en: "How to read a row",
    ru: "Как читать строку",
  },
  "chart.convergence.assumptions": {
    en: "Read a row like this: this is roughly how many tournaments you need before your observed ROI usually stays inside the chosen band around the true ROI at the selected confidence level. Freeze, PKO, Mystery, and Battle Royale compile the default single row of that format at the chosen controls (the same σ as in Schedule mode); the width of the range comes from calibrating that σ against the engine's Monte Carlo. Mix blends the formats by their tournament weights. Schedule mode does not use the global AFS / ROI / rake sliders: it evaluates each row with its own settings and then combines the full schedule variance. Numeric ranges are shown only where that calibration was done; outside that zone the table falls back to a point estimate.",
    ru: "Читай строку так: примерно столько турниров нужно, чтобы при выбранной доверительности наблюдаемый ROI обычно держался внутри указанного диапазона вокруг истинного ROI. Фриз, ПКО, Мистери и Battle Royale считают σ через runtime-компиляцию строки этого формата по умолчанию на выбранных контролах (та же σ, что в режиме Расписание); ширина диапазона взята из сверки этой σ с Монте-Карло движка. Микс объединяет форматы по весам турниров. Режим Расписание не использует глобальные ползунки AFS / ROI / рейка: он считает каждую строку отдельно с её собственными настройками, а потом собирает общую дисперсию всего расписания. Числовой диапазон показывается только там, где проведена эта сверка; вне такой зоны таблица оставляет только точечную оценку.",
  },

  "unit.money": { en: "$", ru: "$" },
  "unit.abi": { en: "ABI", ru: "АБИ" },
  "unit.tourneyCount": { en: "{n} {_tournament}", ru: "{n} {_tournament}" },

  "lineStyle.label": { en: "Line style", ru: "Стиль линий" },
  "lineStyle.preset.classic.label": { en: "Classic", ru: "Классика" },
  "lineStyle.preset.classic.desc": {
    en: "Amber mean + cool blue EV. Balanced readability on dark.",
    ru: "Янтарная основная + прохладная синяя EV. Универсальная читаемость на тёмном фоне.",
  },
  "lineStyle.preset.duotone.label": { en: "Duotone", ru: "Дуотон" },
  "lineStyle.preset.duotone.desc": {
    en: "Teal + magenta complementary pair. Maximum line separation.",
    ru: "Бирюза и магента — комплементарная пара. Максимальное разделение линий.",
  },
  "lineStyle.preset.mono.label": { en: "Monochrome", ru: "Монохром" },
  "lineStyle.preset.mono.desc": {
    en: "Near-monochrome slate. Minimal palette for clean screenshots.",
    ru: "Почти монохромная сланцевая палитра. Минимум цвета — удобно для скриншотов.",
  },
  "lineStyle.preset.vivid.label": { en: "Vivid", ru: "Яркий" },
  "lineStyle.preset.vivid.desc": {
    en: "Saturated purple + yellow. Loud but harmonic editorial accent.",
    ru: "Насыщенная пурпурная и жёлтая палитра. Громкая, но гармоничная.",
  },
  "lineStyle.preset.highContrast.label": { en: "High Contrast", ru: "Контрастный" },
  "lineStyle.preset.highContrast.desc": {
    en: "Colorblind-friendly: Wong palette + thicker lines + distinct dashes.",
    ru: "Для дальтоников: палитра Вонга, утолщённые линии, различимый пунктир.",
  },
  "lineStyle.preset.neon.label": { en: "Neon", ru: "Неон" },
  "lineStyle.preset.neon.desc": {
    en: "Bright fluorescent colours on dark background — maximum visibility.",
    ru: "Яркие флуоресцентные цвета на тёмном фоне — максимальная видимость.",
  },
  "runs.label": { en: "Runs shown", ru: "Показано ранов" },
  "runs.trim.best": { en: "− best", ru: "− лучш." },
  "runs.trim.worst": { en: "− worst", ru: "− худш." },
  "seedBatch.label": { en: "Seed variant", ru: "Вариант сида" },
  "seedBatch.prev": { en: "Previous cached run", ru: "Предыдущий кэшированный ран" },
  "seedBatch.next": { en: "Next cached run", ru: "Следующий кэшированный ран" },
  "seedBatch.pdBusy": {
    en: "The PrimeDope re-run for this run is still computing; switch runs when it finishes.",
    ru: "Пересчёт PrimeDope для этого рана ещё идёт; переключай ран, когда он закончится.",
  },
  "seedBatch.computing": {
    en: "precomputing more in background…",
    ru: "досчитываются ещё в фоне…",
  },
  "seedBatch.full": {
    en: "all sibling runs cached",
    ru: "все соседние раны в кэше",
  },
  "runExport.copyLink": { en: "Copy run link", ru: "Ссылка на прогон" },
  "runExport.copyLink.hint": {
    en: "Copy a link that opens this run's schedule, settings and seed, so running it again gives the same numbers. A recipient in basic mode does not get the advanced-only noise, tilt and compare settings. ResultHub nicknames are left out of the link.",
    ru: "Скопировать ссылку с расписанием, настройками и сидом этого прогона: повторный запуск даст те же числа. У получателя в базовом режиме не применяются расширенные настройки шума, тильта и сравнения. Ники ResultHub в ссылку не попадают.",
  },
  "runExport.copyCsv": { en: "Copy stats CSV", ru: "Статистика в CSV" },
  "runExport.copyCsv.hint": {
    en: "Copy the headline numbers as CSV text.",
    ru: "Скопировать ключевые числа как CSV-текст.",
  },
  "runExport.copied": { en: "copied ✓", ru: "скопировано ✓" },
  "runExport.failed": {
    en: "clipboard blocked",
    ru: "буфер обмена недоступен",
  },
  "runs.mode.worst": { en: "worst", ru: "худшие" },
  "runs.mode.random": { en: "random", ru: "случайные" },
  "runs.mode.best": { en: "best", ru: "лучшие" },
  "runs.mode.title": {
    en: "Which runs to show: worst, random, or best by final profit",
    ru: "Какие раны показывать: худшие, случайные или лучшие по итоговому профиту",
  },
  "refLines.label": { en: "Ref ROI", ru: "ROI линии" },
  "refLines.title": { en: "ROI reference lines", ru: "Опорные ROI линии" },
  "refLines.enabled": { en: "Show line", ru: "Показывать линию" },
  "refLines.color": { en: "Line color", ru: "Цвет линии" },
  "refLines.roi": { en: "ROI %", ru: "ROI %" },
  "refLines.remove": { en: "Remove", ru: "Удалить" },
  "refLines.add": { en: "Add line", ru: "Добавить линию" },
  "section.primedopeReport": { en: "PrimeDope report", ru: "PrimeDope отчёт" },
  "section.pdWeakness": { en: "PrimeDope model flaws", ru: "Минусы модели PrimeDope" },
  "section.settingsDump": { en: "Run settings", ru: "Настройки рана" },
  "section.pdDiff": { en: "PrimeDope diff", ru: "Разница с PrimeDope" },
  "section.pdDiff.freezeouts": {
    en: "PrimeDope diff, bounties off",
    ru: "Разница с PrimeDope без ноков",
  },
  "lineStyle.customize": { en: "Customize", ru: "Настроить" },
  "lineStyle.reset": { en: "Reset", ru: "Сброс" },
  "lineStyle.resetAll": { en: "Reset all", ru: "Сбросить всё" },
  "lineStyle.width": { en: "Width", ru: "Толщина" },
  "lineStyle.line.mean": { en: "Mean winnings", ru: "Средний выигрыш" },
  "lineStyle.line.ev": {
    en: "EV line",
    ru: "Линия EV",
  },
  "lineStyle.line.best": { en: "Luckiest run", ru: "Самый удачный ран" },
  "lineStyle.line.worst": { en: "Unluckiest run", ru: "Самый неудачный ран" },
  "lineStyle.line.p05": {
    en: "Worst 95% run",
    ru: "Худший 95% ран",
  },
  "lineStyle.line.p95": {
    en: "Best 95% run",
    ru: "Лучший 95% ран",
  },
  "presets.export": { en: "Export", ru: "Экспорт" },
  "presets.import": { en: "Import", ru: "Импорт" },
  "presets.importError": {
    en: "Could not read that file — expected JSON exported from variance.lab.",
    ru: "Не смог прочитать файл — ожидается JSON, экспортированный из variance.lab.",
  },
  "presets.importDone": {
    en: "Imported {n} {_preset}.",
    ru: "Импортировано {n} {_preset}.",
  },
  "presets.importStorageFull": {
    en: "Nothing was imported: browser storage is full or blocked.",
    ru: "Ничего не импортировано: хранилище браузера заполнено или заблокировано.",
  },
  "changelog.title": { en: "Changelog", ru: "Чейнджлог" },
  "changelog.v076.title": { en: "v0.7.6 — 2026-04-22", ru: "v0.7.6 — 2026-04-22" },
  "changelog.v076.summary": {
    en: "Result cards and tournament preview became much clearer and easier to scan.",
    ru: "Карточки результатов и превью одного турнира стали заметно понятнее и чище визуально.",
  },
  "changelog.v076.pdWeakness": {
    en: "The PrimeDope weakness section was rewritten around the real MTT math gap: finish shell, modern format channels, and missing uncertainty layers.",
    ru: "Блок про слабости PrimeDope переписан вокруг реального math-gap в MTT: finish-shell, современные форматные каналы и отсутствующие слои неопределённости.",
  },
  "changelog.v075.title": { en: "v0.7.5 — 2026-04-22", ru: "v0.7.5 — 2026-04-22" },
  "changelog.v075.summary": {
    en: "Mystery and Battle Royale now show honest validated convergence ranges instead of vague warnings or stale fits.",
    ru: "Mystery и Battle Royale теперь показывают честные валидированные диапазоны сходимости вместо мутных warning'ов и старых fit-оценок.",
  },
  "changelog.v075.inputs": {
    en: "Numeric drafts are calmer: whole-number boxes stop keeping junk tails, and inputs like 0100 collapse back to 100.",
    ru: "Числовые поля стали спокойнее: цельнопроцентные боксы перестали тащить мусорные хвосты, а ввод вроде 0100 автоматически схлопывается обратно в 100.",
  },
  "changelog.v074v073.title": {
    en: "v0.7.4–0.7.3 — BR and preview cleanup",
    ru: "v0.7.4–0.7.3 — Battle Royale и превью",
  },
  "changelog.v074v073.summary": {
    en: "Battle Royale got saner ROI / winner-first behavior, and the EV split preview became easier to read.",
    ru: "В Battle Royale починили ROI / winner-first логику, а разложение EV в превью стало заметно понятнее.",
  },
  "changelog.v07x.title": {
    en: "v0.7.1–0.7 — major simulator expansion",
    ru: "v0.7.1–0.7 — большое расширение симулятора",
  },
  "changelog.v07x.summary": {
    en: "Cash mode, Mystery, Battle Royale, exact schedule mode, better convergence, and rakeback-aware results all landed here.",
    ru: "Здесь приехали cash mode, Mystery, Battle Royale, exact-режим расписания, сильнее блок сходимости и нормальный учет рейкбека в результатах.",
  },
  "changelog.early.title": {
    en: "Earlier",
    ru: "Раньше",
  },
  "changelog.early.summary": {
    en: "The foundations landed early: PKO support, PrimeDope comparison, EV breakdowns, presets, and import/export.",
    ru: "База появилась здесь: PKO, сравнение с PrimeDope, разложение EV, пресеты и импорт/экспорт.",
  },
  // PrimeDope diff
  "pd.title": {
    en: "Us vs PrimeDope",
    ru: "Мы против PrimeDope",
  },
  "pd.subtitle": {
    en: "Same seed, same schedule — the only difference is the calibration. PrimeDope treats every paid place as equally likely once you cash, so a skilled player's edge shows up only as a higher cash rate, not as deeper finishes. Losing runs and rare outcomes come out structurally softer than reality.",
    ru: "Одно и то же зерно, то же расписание — отличается только калибровка. PrimeDope считает все призовые места равновероятными внутри денег, поэтому эдж скилловика реализуется только через частоту попаданий в деньги, а не через более глубокий проход. Длинные минусы и редкие исходы у него поэтому всегда мягче реальности.",
  },
  "pd.title.freezeouts": {
    en: "Us vs PrimeDope without bounties",
    ru: "Мы против PrimeDope без ноков",
  },
  "pd.subtitle.freezeouts": {
    en: "Same seed, same schedule, two differences: the right column strips every bounty and runs PrimeDope's calibration. Each gap is the bounty effect plus the model effect, not the bounty pool alone, and the right column's cash-in rate need not match your row's.",
    ru: "То же зерно и то же расписание, но отличий два: в правой колонке срезаны все ноки и работает калибровка PrimeDope. Каждая разница — это эффект ноков плюс эффект модели, а не один баунти-пул, и частота попадания в деньги справа может не совпадать с твоей строкой.",
  },
  "pd.subtitle.pdPresetNoKo": {
    en: "Same seed, same schedule, two differences: the PrimeDope column runs PrimeDope's calibration and has every bounty stripped, ours keeps the bounties. Each gap is the model effect plus the bounty effect, not the calibration alone.",
    ru: "То же зерно и то же расписание, но отличий два: в колонке PrimeDope работает его калибровка и срезаны все ноки, в нашей ноки остаются. Каждая разница — это эффект модели плюс эффект ноков, а не одна калибровка.",
  },
  "pd.ours": { en: "ours", ru: "наши" },
  "pd.theirs": { en: "primedope", ru: "primedope" },
  "pd.match": { en: "matches PD", ru: "совпадает с PD" },
  "pd.reproduce.label": { en: "Open PrimeDope", ru: "Открыть PrimeDope" },
  "pd.reproduce.copied": { en: "Copied ✓ opening…", ru: "Скопировано ✓ открываем…" },
  "pd.reproduce.hint": {
    en: "PrimeDope has no pre-fill URL — we open their site and copy a cheat-sheet of your values to the clipboard so you can paste them in.",
    ru: "PrimeDope не поддерживает предзаполнение — мы открываем их сайт и копируем параметры в буфер обмена для ручной вставки.",
  },
  "pd.metric": { en: "Metric", ru: "Метрика" },
  "pd.delta": { en: "Δ", ru: "Δ" },
  "pd.row.itm": { en: "Cash-in rate", ru: "Частота призовых" },
  "pd.row.itm.cash": {
    en: "Cash-in rate (excl. bounties)",
    ru: "Частота кэш-призовых (без баунти)",
  },
  "pd.row.itm.cashNote": {
    en: "Bounty formats: only cash-payout finishes count as ITM here. Bounties are paid separately on every knockout and don't move this number, so comparing against a no-bounty run understates how often you actually get paid.",
    ru: "Для баунти-форматов ITM считает только попадания в кэш-призовые; головы платятся отдельно за каждый нокаут и в эту цифру не входят — поэтому сравнение с фризом занижает реальную частоту выплат.",
  },
  "chart.itmBadge.cash": { en: "Cash-ITM", ru: "Кэш-ITM" },
  "chart.itmBadge.cash.tip": {
    en: "Cash-ITM rate: share of tournaments where you hit a cash payout. Bounty winnings (knockouts) are earned on a separate EV channel and aren't counted here.",
    ru: "Доля турниров, где вы попали в кэш-призовые. Заработок с голов — отдельный EV-канал и в эту цифру не входит.",
  },
  "pd.row.dd": { en: "Average drawdown", ru: "Средняя просадка" },
  "pd.row.cvar": { en: "Average loss in worst 5%", ru: "Средний убыток в худших 5%" },
  "pd.row.pprofit": { en: "Chance to be up", ru: "Шанс выйти в плюс" },
  "pd.row.ror": { en: "Bankroll bust risk", ru: "Риск слить банкролл" },
  "pd.row.var95": { en: "Lower tail 5%", ru: "Нижний хвост 5%" },
  "pd.row.cvar99": { en: "Average loss in worst 1%", ru: "Средний убыток в худших 1%" },
  "pd.row.worstRun": { en: "Worst scenario", ru: "Худший сценарий" },
  "pd.row.bestRun": { en: "Best scenario", ru: "Лучший сценарий" },
  "pd.row.longestBE": { en: "Avg worst flatline", ru: "Средний худший откат" },
  "pd.row.ddWorst": { en: "Deepest drawdown seen", ru: "Максимальная просадка" },
  "pd.row.ev": { en: "Expected profit (EV)", ru: "Ожидаемый профит (EV)" },
  "pd.row.evBeforeTilt": { en: "Expected profit before tilt", ru: "Ожидаемый профит без тильта" },
  "pd.row.mean": { en: "Simulated mean profit", ru: "Средний профит симуляции" },
  "pd.evDelta.title": {
    en: "EV target is pinned in both panes",
    ru: "EV-таргет одинаковый в обеих панелях",
  },
  "pd.evDelta.body": {
    en: "The comparison keeps the same schedule ROI and full-cost EV target on both sides. Differences below are variance / distribution effects, while the actual MC mean can still wander with finite samples.",
    ru: "Сравнение держит один и тот же ROI расписания и EV от полной стоимости на обеих сторонах. Разницы ниже — это эффекты дисперсии и распределения, а фактическое MC-среднее всё ещё может гулять на конечном числе сэмплов.",
  },

  // Payout structure card
  "payouts.primedopeNote": {
    en: "Like PrimeDope preset: this is the row's own payout table. The PrimeDope pass drops bounties and, with \"PD payout curves\" on, pays PrimeDope's table instead.",
    ru: "Пресет «Как на PrimeDope»: это таблица выплат строки. Проход PrimeDope играет без ноков, а с включёнными «Пейаутами ПД» платит по своей таблице.",
  },
  "payouts.title": { en: "Payout ladder", ru: "Выплаты по местам" },
  "payouts.subtitle": {
    en: "{paid} of {total} places paid ({pct}%). Min cash ≈ {min}× buy-in.",
    ru: "Платят {paid} из {total} мест ({pct}%). Мин-кэш ≈ {min}× бай-инов.",
  },
  "payouts.rowPicker": { en: "Pick row", ru: "Выбрать строку" },
  "payouts.palette": { en: "Palette", ru: "Палитра" },
  "payouts.palette.accent": { en: "Accent", ru: "Акцент" },
  "payouts.palette.medal": { en: "Medals", ru: "Медали" },
  "payouts.palette.heat": { en: "Heat", ru: "Жар" },
  "payouts.palette.ocean": { en: "Ocean", ru: "Океан" },
  "payouts.palette.mono": { en: "Mono", ru: "Моно" },
  "payouts.paidTail": { en: "paid tail", ru: "хвост итм" },
  "payouts.nonItm": { en: "no cash", ru: "не итм" },
  "payouts.nonItmShare": {
    en: "{pct}% of field",
    ru: "{pct}% поля",
  },
  "payouts.pool.cash": { en: "Cash pool", ru: "Кеш-пул" },
  "payouts.pool.bounty": { en: "Bounty pool", ru: "Пул ноков" },
  "payouts.pool.note": {
    en: "Bars below show how the cash pool is split across places. Bounties are distributed separately when opponents bust you.",
    ru: "Полосы ниже показывают, как делится кеш-пул по местам. Ноки разыгрываются отдельно — при выбивании соперников.",
  },
  "payouts.pool.noteBr": {
    en: "Bars below show how the cash pool is split across places. The bounty pool is drawn through tiered envelopes opened for the top 9 finishers.",
    ru: "Полосы ниже — распределение кеш-пула по местам. Пул ноков разыгрывается через тиры конвертов, открываемых топ-9 финалистами.",
  },

  // Preview
  "preview.title": { en: "Single-tournament EV", ru: "ЕВ одного турнира" },
  "preview.avgReturn": { en: "EV profit", ru: "EV профит" },
  "preview.primedopeNote": {
    en: "Like PrimeDope: our model here; the PrimeDope pass drops bounties and follows the PD toggles.",
    ru: "Как на PrimeDope: здесь наша модель; проход PrimeDope идёт без ноков и по настройкам ПД.",
  },
  "preview.evSplit": { en: "EV mix", ru: "Состав EV" },
  "preview.evSplit.cash": { en: "cash", ru: "кеш" },
  "preview.evSplit.bounty": { en: "bounty", ru: "ноки" },
  "preview.evBias.label": {
    en: "KOs as % of winnings (cash + KOs)",
    ru: "Доля ноков в выигрыше (кеш + ноки)",
  },
  "preview.evBias.tip": {
    en: "Pick what share of the tournament winnings (cash plus KOs) should come from knockouts. The EV mix above also counts rakeback and the leaderboard promo, so its KO percentage is lower whenever those are on. Under the hood this is still the same cash-vs-bounty rebalance: total ROI stays fixed, while the engine shifts EV between the regular payout pool and the KO pool. Higher KO share means less cash EV and more knockout EV; lower KO share does the opposite. Knockouts can never pay more than the bounty pool holds for one entry: field × buy-in × bounty share × the chance of not finishing last. On small fields or with a small bounty share, a high KO share stops at that limit, the slider has no effect past it, and the cash side is asked for the rest of the ROI. If the cash side cannot pay it (a pinned ITM that runs out of room, or a model with a fixed shape), the row cannot reach its ROI and Run is blocked. Knockouts cannot pay less than a minimum either: the knockout edge cannot fall below the one that still pays the winner the last knockout (in PKO and Ocean KO the winner's own starting head plus the runner-up's, in Mystery and Battle Royale one envelope), and the same edge sets what the other deep finishes collect. A low KO share stops at that minimum, and where the cash side cannot come down that far (a pinned ITM, or a model with a fixed shape), the row cannot reach its ROI and Run is blocked. In Battle Royale, the published envelope table keeps average KO size fixed, so the shift increases expected KO count instead of inflating each envelope.",
    ru: "Выбирает, какая доля выигрыша в турнире (кеш плюс ноки) должна приходить из ноков. «Состав EV» выше учитывает ещё рейкбек и промо лидерборда, поэтому доля ноков там ниже, когда они включены. Под капотом это тот же самый ребаланс между кеш-пулом и KO-пулом: общий ROI остаётся фиксированным, а движок перекладывает EV между выплатами за места и ноками. Больше доля ноков — меньше EV от мест и больше EV от KO-канала; меньше доля ноков — наоборот. Ноки не могут принести больше, чем KO-пул способен выплатить одному игроку: поле × бай-ин × доля баунти × шанс не вылететь последним. На маленьких полях или при малой доле баунти высокая доля ноков упирается в этот предел, дальше ползунок ничего не меняет, а остаток ROI добирается кешем. Если кешу это не под силу (зафиксированный ITM упирается в предел или у модели фиксированная форма), ROI строки недостижим и запуск блокируется. Ниже определённого минимума ноки тоже не опускаются: перевес в ноках не может быть меньше того, при котором победитель всё ещё забирает последний нок (в PKO и Ocean KO — свою стартовую голову и голову второго места, в Mystery и Battle Royale — один конверт), а тот же перевес задаёт, сколько ноков приносят остальные глубокие финиши. Низкая доля ноков упирается в этот минимум, а если кеш не может опуститься так низко (зафиксированный ITM или модель с фиксированной формой), ROI строки недостижим и запуск блокируется. В Battle Royale средний размер конверта фиксирован таблицей, поэтому сдвиг увеличивает ожидаемое число ноков, а не раздувает каждый отдельный нок.",
  },
  "preview.evBias.cash": { en: "cash", ru: "кэш" },
  "preview.evBias.bounty": { en: "KOs", ru: "ноки" },
  "preview.evBias.reset": { en: "reset", ru: "сброс" },
  "preview.evBias.poolCap": {
    en: "The bounty pool caps KOs at {x} of the winnings on this row.",
    ru: "KO-пул этого турнира не даёт нокам больше {x} выигрыша.",
  },
  "preview.evBias.range": {
    en: "On this row KOs make {lo} to {hi} of the winnings.",
    ru: "В этом турнире ноки дают от {lo} до {hi} выигрыша.",
  },
  "preview.evBias.gap": {
    en: "KOs cannot make exactly {x} of the winnings on this row; the nearest it plays is {y}.",
    ru: "Ровно {x} выигрыша ноки в этом турнире не дают; ближе всего — {y}.",
  },
  "preview.topHeavyBias.label": {
    en: "ITM top-heaviness",
    ru: "% топ-хеви ITM",
  },
  "preview.topHeavyBias.tip": {
    en: "Changes how finishes are distributed inside the paid band without changing total EV. Left flattens the ITM distribution toward lower cashes; right pushes more mass upward. In fixed-ITM freezeouts this multiplicatively tilts the free paid places before α closes EV; in Battle Royale it walks the feasible 1st/2nd/3rd line while keeping the chosen cash EV fixed.",
    ru: "Меняет, как распределяются места внутри призовой зоны, не меняя общий EV. Влево — ITM становится ровнее и ближе к нижним кешам; вправо — больше массы уходит вверх. Во фризах с фиксированным ITM это мультипликативно наклоняет свободные платные места перед тем, как α закрывает EV; в Battle Royale двигает точку по допустимой линии 1/2/3 места, сохраняя выбранный cash EV.",
  },
  "preview.topHeavyBias.flat": { en: "flatter", ru: "ровнее" },
  "preview.topHeavyBias.heavy": { en: "top-heavy", ru: "топ-хеви" },
  "preview.topHeavyBias.unsupported": {
    en: "With this finish model the slider has no consistent effect at the same EV, so the engine ignores it. It works with the power-law models and in Battle Royale.",
    ru: "С этой моделью финишей ползунок не даёт устойчивого эффекта при том же EV, поэтому движок его не учитывает. Он работает со степенными моделями и в Battle Royale.",
  },
  "preview.evSplit.bountyRegular": {
    en: "bounty (regular)",
    ru: "ноки (обычные)",
  },
  "preview.evSplit.bountyJackpot": {
    en: "jackpot (≥{x}×)",
    ru: "джекпот (≥{x}×)",
  },
  "preview.evSplit.jackpotTip": {
    en: "Expected $ per entry from per-KO envelope draws that pay ≥{x}× the mean bounty. Battle Royal reads GG's published 10-tier table; plain Mystery approximates via the log-normal tail. PKO and freezeouts effectively zero.",
    ru: "Ожидаемые $ с входа от тех per-KO конвертов, которые платят ≥{x}× средней головы. Battle Royal читает опубликованную GG 10-тировую таблицу; обычный Mystery — через хвост лог-нормали. PKO и фризы фактически 0.",
  },
  "preview.hover.places": { en: "places", ru: "места" },
  "preview.hover.placesVary": { en: "depend on field size", ru: "зависят от размера поля" },
  "preview.hover.hitRate": { en: "Hit rate", ru: "Как часто" },
  "preview.hover.oddsIn": { en: "in", ru: "из" },
  "preview.hover.givenHit": { en: "When you land here", ru: "Когда попадаешь сюда" },
  "preview.hover.cashPayout": { en: "Cash payout", ru: "Кеш-выплата" },
  "preview.hover.bountyTotal": { en: "Bounty $", ru: "Ноки $" },
  "preview.hover.bountyHeads": { en: "Heads busted (avg)", ru: "Выбитых голов (среднее)" },
  "preview.hover.bountyAvgSize": { en: "Avg head size", ru: "Средний размер нока" },
  "preview.hover.totalTake": { en: "Total take", ru: "Всего на руки" },
  "preview.hover.perEntry": {
    en: "Contribution to EV per entry (× hit rate)",
    ru: "Вклад в EV на вход (× частота)",
  },
  "preview.rowPicker": {
    en: "Row",
    ru: "Строка",
  },
  "preview.statRoi": { en: "ROI", ru: "ROI" },
  "preview.statBountyPko": {
    en: "progressive PKO",
    ru: "прогрессивные PKO",
  },
  "preview.statBountyFlat": {
    en: "flat KO",
    ru: "обычные KO",
  },
  "preview.evBreakdown": {
    en: "Where the profit comes from",
    ru: "Откуда приходит профит",
  },
  "preview.colEv": { en: "% of EV", ru: "% EV" },
  "preview.colField": { en: "top %", ru: "топ %" },
  "preview.colEq": { en: "eq %", ru: "равн %" },
  "preview.colRoi": { en: "$ / entry", ru: "$ / вход" },
  "preview.evBreakdownTotal": { en: "ROI per entry", ru: "ROI на вход" },
  "preview.probFirstCash": {
    en: "First min-cash (after bubble)",
    ru: "Первый мин-кеш (после бабла)",
  },
  "preview.probBubble": { en: "Bubble boy", ru: "Бабл-бой" },
  "preview.tierWinner": { en: "1st place", ru: "1-е место" },
  "preview.tierTop3": { en: "2nd-3rd", ru: "2-3 места" },
  "preview.tierFt": { en: "4th-9th", ru: "4-9 места" },
  "preview.tierFtNonCash": { en: "5th-9th", ru: "5-9 места" },
  "preview.tierTop27": { en: "10th-27th", ru: "10-27 места" },
  "preview.tierPlaceOne": { en: "Place {n}", ru: "{n}-е место" },
  "preview.tierPlaceRange": { en: "Places {lo}-{hi}", ru: "{lo}-{hi} места" },
  "preview.tierRestItm": { en: "Rest of cashes", ru: "Остальные кеши" },
  "preview.tierOotm": { en: "Not ITM", ru: "Не ITM" },
  "preview.itmLocked": {
    en: "This row inherits the global ITM%. To override just this tournament, set its ITM% inside the schedule row.",
    ru: "Эта строка наследует глобальный ITM%. Чтобы переопределить его только для этого турнира, задай ITM% в самой строке расписания.",
  },
  "controls.itmTarget.hint": {
    en: "Global in-the-money rate applied to every row that has no ITM % of its own. Pins how often you cash regardless of ROI — the skill then shows up as running deeper, not cashing more often. Untick to let each row use its payout table's paid fraction.",
    ru: "Глобальная частота попадания в призы для всех строк без своего ITM %. Фиксирует, как часто ты заходишь в деньги независимо от ROI — скилл проявляется как более глубокие заносы, а не более частые. Сними галку, чтобы строки брали paid-фракцию своей структуры выплат.",
  },
  "controls.itmTarget.label": {
    en: "ITM %",
    ru: "ITM%",
  },
  "controls.rakeback.label": {
    en: "Rakeback %",
    ru: "Рейкбек %",
  },
  "controls.rakeback.title": {
    en: "Global promo budget from rake. By default it comes back as direct deterministic RB after every entry. In advanced mode, BR rows can divert part of that same budget into the separate leaderboard channel instead.",
    ru: "Глобальный промо-бюджет из рейка. По умолчанию он возвращается как прямой детерминированный RB после каждого входа. В advanced-режиме BR-строки могут увести часть этого же бюджета в отдельный лидербордный канал.",
  },
  "controls.rakeback.avgBr": {
    en: "40% BR ref",
    ru: "40% BR",
  },
  "controls.rakeback.avgBrTitle": {
    en: "Set the rough Battle Royale regulars reference: 40% of paid rake returned as rakeback.",
    ru: "Поставить примерный ориентир регов Battle Royale: 40% уплаченного рейка возвращается рейкбеком.",
  },
  "controls.brLeaderboard.label": {
    en: "BR leaderboard",
    ru: "Лидерборд BR",
  },
  "controls.brLeaderboard.note": {
    en: "Observed reconstructs leaderboard promo from profile totals; Manual and Lookup let you plan a target limit without played distance there. This stays separate from path-risk metrics.",
    ru: "Observed восстанавливает промо из totals профиля; Manual и Lookup позволяют планировать нужный лимит без своей дистанции на нём. В path-risk метрики это не входит.",
  },
  "controls.brLeaderboard.lockedBasic": {
    en: "This block is editable in advanced mode. Saved or shared leaderboard values still apply to the EV total in basic mode.",
    ru: "Этот блок редактируется в advanced-режиме. Сохранённые или шаренные leaderboard-значения всё равно входят в общий EV в basic-режиме.",
  },
  "controls.brLeaderboard.mode.off": {
    en: "Off",
    ru: "Выкл.",
  },
  "controls.brLeaderboard.mode.observed": {
    en: "Observed",
    ru: "Observed",
  },
  "controls.brLeaderboard.mode.manual": {
    en: "Manual",
    ru: "Manual",
  },
  "controls.brLeaderboard.mode.lookup": {
    en: "Lookup",
    ru: "Lookup",
  },
  "controls.brLeaderboard.prizes": {
    en: "Observed LB prizes",
    ru: "LB-призы из профиля",
  },
  "controls.brLeaderboard.prizesHint": {
    en: "Total leaderboard prizes from the observed profile window.",
    ru: "Сумма лидербордных призов в том наблюдаемом окне, которое ты разбираешь.",
  },
  "controls.brLeaderboard.tournaments": {
    en: "Observed tournaments",
    ru: "Турниров в профиле",
  },
  "controls.brLeaderboard.tournamentsHint": {
    en: "Total Battle Royale tournaments from the same observed profile window.",
    ru: "Общее число Battle Royale турниров в том же окне профиля.",
  },
  "controls.brLeaderboard.lbPerTournament": {
    en: "LB / tournament",
    ru: "LB / турнир",
  },
  "controls.brLeaderboard.lbPerTournamentHint": {
    en: "Observed leaderboard dollars per tournament. This is the direct anchor used for the current projection.",
    ru: "Наблюдаемый лидербордный доллар на турнир. Это прямой якорь, от которого строится текущая проекция.",
  },
  "controls.brLeaderboard.observedAbi": {
    en: "Observed ABI",
    ru: "Observed ABI",
  },
  "controls.brLeaderboard.observedAbiHint": {
    en: "Reconstructed ABI from the points split across stakes. This is used only as a confidence check against the current BR mix.",
    ru: "Восстановленный ABI по долям очков между лимитами. Он нужен только как проверка, насколько текущий BR-микс похож на наблюдаемый.",
  },
  "controls.brLeaderboard.pointsHint": {
    en: "Observed leaderboard points by stake for the same profile window.",
    ru: "Наблюдаемые лидербордные очки по лимитам в том же окне профиля.",
  },
  "controls.brLeaderboard.observedUsernameLabel": {
    en: "GGPoker nicks",
    ru: "Ники на GGPoker",
  },
  "controls.brLeaderboard.observedUsernameHint": {
    en: "Comma-separated. Add prior nicks here too — ResultHub doesn't track GGPoker rename history, so the lookup pulls each one and sums the totals. “Observed tournaments” stays manual — the API doesn't expose it.",
    ru: "Через запятую. Добавь сюда и прежние ники — ResultHub не знает истории смены ника на GGPoker, поиск пройдёт по каждому и сложит итоги. «Турниров в профиле» остаётся ручным — API его не отдаёт.",
  },
  "controls.brLeaderboard.observedUsernamePlaceholder": {
    en: "e.g. currentNick, oldNick",
    ru: "например, currentNick, oldNick",
  },
  "controls.brLeaderboard.lookupAction": {
    en: "Pull from ResultHub",
    ru: "Подтянуть из ResultHub",
  },
  "controls.brLeaderboard.lookupPending": {
    en: "Loading…",
    ru: "Загрузка…",
  },
  "controls.brLeaderboard.lookupOk": {
    en: "Filled from ResultHub for {from} → {to}.",
    ru: "Заполнено из ResultHub за {from} → {to}.",
  },
  "controls.brLeaderboard.lookupError.network": {
    en: "Could not reach our ResultHub proxy. Check your connection and try again.",
    ru: "Не удалось достучаться до нашего ResultHub-прокси. Проверь сеть и попробуй ещё раз.",
  },
  "controls.brLeaderboard.lookupError.timeout": {
    en: "ResultHub timed out. Try again in a moment.",
    ru: "ResultHub не ответил вовремя. Попробуй ещё раз через секунду.",
  },
  "controls.brLeaderboard.lookupError.bad-status": {
    en: "ResultHub returned an unexpected response. Their API may be down or rate-limited.",
    ru: "ResultHub вернул неожиданный ответ. Возможно, их API лежит или сработал rate-limit.",
  },
  "controls.brLeaderboard.lookupError.bad-json": {
    en: "ResultHub returned malformed data — they may have changed the API. Please report this.",
    ru: "ResultHub вернул битый JSON — возможно, у них поменялся API. Сообщи об этом.",
  },
  "controls.brLeaderboard.lookupError.no-data": {"en":"ResultHub has no recorded Battle Royale data for this username. Check the spelling and the profile history.","ru":"У ResultHub нет сохранённых данных Battle Royale по этому нику. Проверь написание и историю профиля."},
  "controls.brLeaderboard.lookupError.empty-username": {
    en: "Type a ResultHub username first.",
    ru: "Сначала введи ник в ResultHub.",
  },
  "controls.brLeaderboard.manualStake": {
    en: "Target stake",
    ru: "Целевой лимит",
  },
  "controls.brLeaderboard.manualStakeHint": {
    en: "Auto uses the current BR schedule ABI; fixed stake forces a specific leaderboard dataset.",
    ru: "Auto берёт ABI текущего BR-расписания; фиксированный лимит принудительно выбирает нужный датасет лидерборда.",
  },
  "controls.brLeaderboard.manualStakeAuto": {
    en: "Auto ({stake})",
    ru: "Auto ({stake})",
  },
  "controls.brLeaderboard.manualPerTournament": {
    en: "Expected LB / tournament",
    ru: "Ожидаемый LB / турнир",
  },
  "controls.brLeaderboard.manualPerTournamentHint": {
    en: "Built from target daily points matched against the built-in leaderboard snapshots for the selected stake.",
    ru: "Считается из целевых дневных очков, сматченных к встроенным snapshot-ам лидерборда выбранного лимита.",
  },
  "controls.brLeaderboard.manualSource": {
    en: "{stake}: built-in finished leaderboard days {from} to {to}.",
    ru: "{stake}: встроенные завершённые дни лидерборда с {from} по {to}.",
  },
  "controls.brLeaderboard.manualNoBuiltInData": {
    en: "{stake}: no built-in snapshots yet, so Manual adds no promo for this stake. Use Lookup for it.",
    ru: "{stake}: встроенных snapshot-ов пока нет, поэтому Manual не добавляет промо для этого лимита. Используй Lookup.",
  },
  "controls.brLeaderboard.manualProjected": {
    en: "Projected promo",
    ru: "Проекция промо",
  },
  "controls.brLeaderboard.manualProjectedHint": {
    en: "Expected leaderboard dollars added to the current BR sample: LB/tournament × BR tournaments.",
    ru: "Ожидаемые лидербордные доллары в текущем BR-сэмпле: LB/турнир × BR-турниры.",
  },
  "controls.brLeaderboard.manualVolume": {
    en: "BR tournaments",
    ru: "BR-турниры",
  },
  "controls.brLeaderboard.manualVolumeHint": {
    en: "Current BR tournament volume after schedule repeats.",
    ru: "Текущий объём BR-турниров после повторов расписания.",
  },
  "controls.brLeaderboard.manualPct": {
    en: "Of current buy-ins",
    ru: "От текущих бай-инов",
  },
  "controls.brLeaderboard.manualPctHint": {
    en: "Manual promo as a percentage of the current BR buy-ins.",
    ru: "Ручное промо как процент от текущих BR-бай-инов.",
  },
  "controls.brLeaderboard.lookupTournamentsPerDay": {
    en: "Tournaments / day",
    ru: "Турниров / день",
  },
  "controls.brLeaderboard.lookupTournamentsPerDayHint": {
    en: "Daily BR volume used to convert average points into a leaderboard score.",
    ru: "Дневной BR-объём, через который средние очки переводятся в очки лидерборда.",
  },
  "controls.brLeaderboard.lookupPointsPerTournament": {
    en: "Points / tournament",
    ru: "Очков / турнир",
  },
  "controls.brLeaderboard.lookupPointsPerTournamentHint": {
    en: "Average leaderboard points from one BR tournament.",
    ru: "Средние лидербордные очки с одного BR-турнира.",
  },
  "controls.brLeaderboard.lookupTargetPoints": {
    en: "Target points / day",
    ru: "Целевые очки / день",
  },
  "controls.brLeaderboard.lookupTargetPointsHint": {
    en: "Tournaments/day × points/tournament. This score is looked up in each pasted leaderboard day.",
    ru: "Турниров/день × очков/турнир. По этим очкам ищется место в каждом импортированном дне.",
  },
  "controls.brLeaderboard.lookupPerTournament": {
    en: "Lookup LB / tournament",
    ru: "Lookup LB / турнир",
  },
  "controls.brLeaderboard.lookupPerTournamentHint": {
    en: "Average daily leaderboard prize divided by tournaments/day.",
    ru: "Средний дневной лидербордный приз, делённый на турниров/день.",
  },
  "controls.brLeaderboard.lookupAvgPrize": {
    en: "Avg daily prize",
    ru: "Средний приз / день",
  },
  "controls.brLeaderboard.lookupAvgPrizeHint": {
    en: "Average prize at the target score across imported leaderboard days.",
    ru: "Средний приз на целевых очках по импортированным дням лидерборда.",
  },
  "controls.brLeaderboard.lookupParsedDays": {
    en: "Parsed days",
    ru: "Дней распознано",
  },
  "controls.brLeaderboard.lookupParsedDaysHint": {
    en: "Imported leaderboard snapshots that contain rank, points and prize rows.",
    ru: "Импортированные срезы лидерборда, где найдены строки rank, points и prize.",
  },
  "controls.brLeaderboard.lookupImportLabel": {
    en: "Paste leaderboard page code",
    ru: "Код страницы лидерборда",
  },
  "controls.brLeaderboard.lookupImportHint": {
    en: "Paste one leaderboard day, add it, then repeat for the next day. Only compact rank/points/prize rows are saved.",
    ru: "Вставь один день лидерборда, добавь его, потом повтори для следующего дня. Сохраняются только компактные rank/points/prize строки.",
  },
  "controls.brLeaderboard.lookupImportPlaceholder": {
    en: "<tr><td>42</td><td>Nick</td><td>6400</td><td>$8</td></tr>",
    ru: "<tr><td>42</td><td>Nick</td><td>6400</td><td>$8</td></tr>",
  },
  "controls.brLeaderboard.lookupAddSnapshot": {
    en: "Add day",
    ru: "Добавить день",
  },
  "controls.brLeaderboard.lookupClearSnapshots": {
    en: "Clear days",
    ru: "Очистить дни",
  },
  "controls.brLeaderboard.lookupParseError": {
    en: "Could not find leaderboard rows with rank, points and prize.",
    ru: "Не нашёл строки лидерборда с местом, очками и призом.",
  },
  "controls.brLeaderboard.lookupEmpty": {
    en: "No leaderboard days imported yet.",
    ru: "Пока нет импортированных дней лидерборда.",
  },
  "controls.brLeaderboard.lookupDayLabel": {
    en: "Day {n}",
    ru: "День {n}",
  },
  "controls.brLeaderboard.lookupSnapshotLine": {
    en: "{label}: {entries} rows · {rank} at {points} pts · {prize}",
    ru: "{label}: {entries} строк · {rank} на {points} pts · {prize}",
  },

  // Footer
  "footer.line": {
    en: "MTT variance calculator",
    ru: "Калькулятор дисперсии МТТ",
  },
  "footer.line.cash": {
    en: "Cash game variance calculator",
    ru: "Калькулятор дисперсии кэш-игр",
  },
  "footer.state": {
    en: "Settings are saved automatically",
    ru: "Настройки сохраняются автоматически",
  },

  // Streak catalog
  "dd.title": { en: "Toughest streaks", ru: "Самые жёсткие стрики" },
  "dd.sub": {
    en: "Top-3 deepest streaks and top-3 biggest upswings across samples",
    ru: "Топ-3 самых глубоких стрика и топ-3 самых больших апсвинга по сэмплам",
  },
  "dd.rank": { en: "#", ru: "#" },
  "dd.depth": { en: "Drawdown depth", ru: "Глубина просадки" },
  "dd.height": { en: "Upswing height", ru: "Высота апстрика" },
  "dd.final": { en: "Final profit", ru: "Итог сэмпла" },
  "dd.breakeven": { en: "Longest zero-streak", ru: "Самая долгая игра в ноль" },
  "dd.worstDown": { en: "Worst streaks", ru: "Худшие стрики" },
  "dd.bestUp": { en: "Best upswings", ru: "Лучшие апсвинги" },

  // Help tooltips — controls panel
  "help.trigger": { en: "Help", ru: "Справка" },
  "help.scheduleRepeats": {"en":"Target number of tournaments in each simulated run. Changing it redistributes the row counts in proportion to the current schedule and uses one schedule pass. Each row keeps at least one tournament; the target cannot be smaller than the number of rows.","ru":"Число турниров в каждом прогоне. При изменении дистанции количества в строках перераспределяются пропорционально текущему расписанию, которое затем проходит один раз. В каждой строке остаётся хотя бы один турнир, поэтому дистанция не может быть меньше числа строк."},
  "help.samples": {
    en: "How many alternative futures to simulate. More = smoother tails and worst-case numbers, slower to compute. 5k is quick, 50k is overkill-nice.",
    ru: "Сколько альтернативных вариантов прогнать. Больше — точнее хвосты и худшие раны, но дольше. 5k — быстро, 50k — с запасом.",
  },
  "help.finishModel": {
    en: "How your skill distributes across finish places — does it mostly show up as deep runs, or as lots of small cashes?\n\nOptions:\n• Power-law — skill pays off deep; the closer to 1st, the bigger the lift. (default: α is solved to hit your ROI and ITM comes from the schedule row — a power-law shape, not a fit to real tournament data)\n• Linear skill — steady lift toward the top, less dramatic\n• Stretched-exp — middle ground between those two\n• Plackett–Luce — classic ranking model, mathematically sound\n• Uniform — a no-skill reference: every paid place is equally likely, so your ROI is not applied; the result follows from ITM and payouts (about −rake at the payout table's own ITM)\n• Empirical — built from a CSV of your own real finish history over the whole field; neither your ROI nor the row's ITM is applied there, the history keeps its own ITM",
    ru: "Как скилл распределяется по местам: глубокие финиши или много мин-кешей?\n\nОпции:\n• Power-law — скилл работает в глубоких финишах; чем ближе к 1-му, тем сильнее лифт (дефолт: α подбирается под твой ROI, ITM берётся из строки расписания; форма степенная, не подгонка под реальные турниры)\n• Linear skill — плавный лифт к топу, менее драматичный\n• Stretched-exp — промежуточный вариант\n• Plackett–Luce — классическая модель ранжирования, математически чистая\n• Uniform — эталон без скилла: все призовые места равновероятны, поэтому ROI не применяется; итог следует из ITM и выплат (около −рейка при ITM самой сетки выплат)\n• Empirical — по CSV реальных финишей по всему полю; ни ROI, ни ITM строки там не применяются, ITM берётся из самой истории",
  },
  "help.alphaOverride": {"en":"Adjust the three real-data tilt models from −0.5 to 0.5; blank or 0 keeps the neutral reference shape. Other models use the fixed-ITM calibration or their fixed shape, so manual alpha is unavailable. Switching models clears the override.","ru":"Настройка трёх real-data tilt моделей от −0,5 до 0,5; пустое поле или 0 сохраняет нейтральную форму референса. В других моделях действует калибровка под заданный ITM или фиксированная форма, поэтому ручной alpha недоступен. При смене модели значение сбрасывается."},
  "help.roiStdErr": {
    en: "How uncertain you are about your real ROI, as a fraction. 0.05 = \"my true ROI is maybe ±5 pp off\". 0 = you know ROI exactly (PrimeDope's assumption). On each run the engine rolls one random skill shift applied across every tournament in that run — the biggest source of bad-tail swings PrimeDope ignores.",
    ru: "Неопределённость в истинном ROI (как доля). 0.05 = «реальный ROI может быть ±5 пп от заданного». 0 = ROI известен точно (допущение PrimeDope). На каждом ране движок генерирует один случайный сдвиг скилла на все турниры этого рана — основной источник хвостовых стриков, который PrimeDope игнорирует.",
  },
  "help.compare": {
    en: "Runs a second simulation on the same seed with PrimeDope's uniform-lift calibration. Two trajectory charts side-by-side + a full diff table. Roughly doubles run time.",
    ru: "Запускает вторую симуляцию на том же сиде с калибровкой PrimeDope (uniform-lift). Два графика бок-о-бок + таблица расхождений. Время рана удваивается.",
  },

  // Help tooltips — schedule editor columns
  "help.row.label": {
    en: "Free-form name for the row. Cosmetic only — doesn't affect the math.",
    ru: "Произвольное название строки. Чисто косметика — на расчёт не влияет.",
  },
  "help.row.players": {
    en: "AFS — average field size: how many entrants register. Sets the places (1..N) the finish-model samples from and scales the prize pool. With a field-size range (Advanced) it shows the range midpoint and is read-only.",
    ru: "AFS — среднее поле (average field size): сколько игроков заявлено. Задаёт места (1..N) для финиш-модели и масштабирует призовой. При диапазоне размеров поля (в расширенных параметрах) показывает его середину и недоступно для правки.",
  },
  "help.row.buyIn": {
    en: "Buy-in in poker format. \"50+5\" = $50 buy-in + $5 rake (before \"+\" goes to pool, after is the room's fee). Just \"50\" keeps the current rake. For Ocean KO and GG Battle Royale a single number is the full ticket as the lobby lists it: \"100\" = $92 prizes + $8 fee. Real entry cost = buyIn + rake. Note on convention: the rake % we show is fee ÷ net buy-in, not fee ÷ total ticket. Entering \"9.20+0.80\" displays as 8.7% rake ($0.80 ÷ $9.20) even though your room calls the same fee 8% of the $10 ticket — same dollars, different denominator.",
    ru: "Бай-ин в покерном формате. «50+5» = $50 бай-ин + $5 рейк (до «+» идёт в призовой, после — комиссия рума). Просто «50» оставляет текущий рейк. В Ocean KO и GG Battle Royale одно число — полный билет, как в лобби: «100» = $92 призовых + $8 рейка. Реальная цена входа = buyIn + rake. О конвенции: рейк в % считается от чистого бай-ина, а не от полного тикета. «9.20+0.80» показывается как 8.7% рейк ($0.80 ÷ $9.20), хотя в руме ту же сумму называют 8% от $10 тикета — сумма та же, знаменатель другой.",
  },
  "help.row.roi": {
    en: "Target poker ROI before global rakeback, as a % of full ticket cost: profit ÷ (buy-in × (1+rake)). Global rakeback is added separately as a deterministic shift. For Battle Royale rows only, the small RB helper converts a reported ROI with rakeback into this pre-rakeback field.",
    ru: "Целевой покерный ROI до глобального рейкбека, считается от полной стоимости входа: прибыль ÷ (бай-ин × (1+рейк)). Глобальный рейкбек добавляется отдельно детерминированным сдвигом. Только у строк Battle Royale маленький RB-помощник переводит reported ROI с рейкбеком в это поле до рейкбека.",
  },
  "help.row.payouts": {
    en: "Shape of the prize ladder. Standard ~15% ITM, Flat ~20% (shallower top), Top-heavy ~12% (steeper), plus real captured curves (PokerStars / GG / Sunday Million / Bounty Builder). WTA = 100% to 1st. Custom = your own %.",
    ru: "Форма призовой сетки. Standard ~15% ITM, Flat ~20% (плоский топ), Top-heavy ~12% (крутой), плюс реальные кривые (PokerStars / GG / Sunday Million / Bounty Builder). WTA = 100% победителю. Custom = свои %.",
  },
  "help.row.count": {"en":"Number of tournaments from this row in one schedule pass. Use whole numbers; the total-distance control redistributes these counts proportionally.","ru":"Число турниров из этой строки за один проход расписания. Используются целые числа; поле общей дистанции перераспределяет эти количества пропорционально."},

  "emp.title": { en: "Empirical PMF source", ru: "Источник эмпирической PMF" },
  "emp.paste": {
    en: "Paste finish positions, one per line",
    ru: "Вставь финишные места, по одному в строку",
  },
  "emp.clear": { en: "Clear", ru: "Очистить" },
  "emp.loaded": { en: "Loaded", ru: "Загружено" },
  "emp.entries": { en: "entries", ru: "записей" },
  "emp.none": {
    en: "No data — Empirical falls back to the uniform finish distribution: every paid place is equally likely and your ROI target is not applied; the result follows from ITM and payouts (about −rake at the payout table's own ITM).",
    ru: "Нет данных — Empirical берёт равномерное распределение финишей: все призовые места равновероятны, цель по ROI не применяется; итог следует из ITM и выплат (около −рейка при ITM самой сетки выплат).",
  },

  // Cash-game mode (advanced only)
  "mode.tab.label": { en: "Game format", ru: "Формат игры" },
  "mode.tab.mtt": { en: "MTT", ru: "Турниры" },
  "mode.tab.cash": { en: "Cash", ru: "Кэш" },
  "cash.section.inputs.title": { en: "Cash inputs", ru: "Параметры кэша" },
  "cash.section.results.title": { en: "Cash results", ru: "Результаты кэша" },
  "cash.group.session": { en: "Session", ru: "Сессия" },
  "cash.group.rake": { en: "Rakeback", ru: "Рейкбек" },
  "cash.group.hourly": { en: "Volume lens", ru: "Темп / $ в час" },
  "cash.group.stakes": { en: "Stake mix", ru: "Микс лимитов" },
  "cash.stakes.toggle.hint": {
    en: "Mix several stakes or rooms. Each row has its own winrate, SD, bbSize, rake.",
    ru: "Миксуй несколько лимитов или румов. У каждой строки свой WR, SD, bbSize, рейк.",
  },
  "cash.stakes.row.label": { en: "Label", ru: "Метка" },
  "cash.stakes.row.handShare": { en: "Share of hands", ru: "Доля раздач" },
  "cash.stakes.row.bbSize": { en: "BB ($)", ru: "BB ($)" },
  "cash.stakes.row.rake": { en: "Rake (bb/100)", ru: "Рейк (bb/100)" },
  "cash.stakes.row.rbPct": { en: "RB %", ru: "RB %" },
  "cash.stakes.row.pvi": { en: "PVI", ru: "PVI" },
  "cash.stakes.add": { en: "+ Add row", ru: "+ Добавить строку" },
  "cash.stakes.remove": { en: "Remove", ru: "Удалить" },
  "cash.stakes.seedLabel": { en: "NL{n}", ru: "NL{n}" },
  "cash.stakes.share.ok": {
    en: "Current row-share sum: {sum}.",
    ru: "Текущая сумма долей: {sum}.",
  },
  "cash.stakes.share.renorm": {
    en: "Current row-share sum: {sum}. The engine renormalizes it to 1.00 before the run.",
    ru: "Текущая сумма долей: {sum}. Перед запуском движок перенормирует её к 1.00.",
  },
  "cash.stakes.refBbHint": {
    en: "Top-level BB size is the reference denomination for bankroll. Rows with larger BB scale up proportionally.",
    ru: "Верхний BB — это базовая валюта банкролла. Строки с большим BB скейлятся вверх пропорционально.",
  },
  "cash.wrBb100.label": { en: "Winrate (bb/100)", ru: "Винрейт (bb/100)" },
  "cash.sdBb100.label": { en: "Std dev (bb/100)", ru: "SD (bb/100)" },
  "cash.hands.label": { en: "Hands", ru: "Раздач" },
  "cash.nSimulations.label": { en: "Simulations", ru: "Симуляций" },
  "cash.hands.budgetHint": {
    en: "Up to {max} hands at {sims} simulations (hands × simulations ≤ {total}). Lower Simulations to raise the cap.",
    ru: "До {max} раздач при {sims} симуляциях (раздачи × симуляции ≤ {total}). Чтобы поднять потолок, уменьши число симуляций.",
  },
  "cash.nSimulations.budgetHint": {
    en: "Up to {max} simulations at {hands} hands (hands × simulations ≤ {total}). Lower Hands to raise the cap.",
    ru: "До {max} симуляций при {hands} раздачах (раздачи × симуляции ≤ {total}). Чтобы поднять потолок, уменьши число раздач.",
  },
  "cash.bbSize.label": { en: "BB size ($)", ru: "Размер BB ($)" },
  "cash.baseSeed.label": { en: "Seed", ru: "Сид" },
  "cash.rake.enabled.label": { en: "Rakeback", ru: "Рейкбек" },
  "cash.rake.contrib.label": {
    en: "Rake contributed (bb/100)",
    ru: "Платишь рейка (bb/100)",
  },
  "cash.rake.rbPct.label": { en: "Advertised RB %", ru: "Заявленный RB %" },
  "cash.rake.pvi.label": { en: "PVI", ru: "PVI" },
  "cash.rake.pvi.hint": {
    en: "PVI ≤ 1 discounts advertised RB (regs lose a share to segmentation).",
    ru: "PVI ≤ 1 режет заявленный RB (рег теряет долю на сегментации).",
  },
  "cash.hours.handsPerHour.label": {
    en: "Hands / hour",
    ru: "Раздач в час",
  },
  "cash.hours.hint": {
    en: "Only translates EV into $/hour. It does not change swings, drawdowns, or the trajectory shape.",
    ru: "Только переводит EV в $/час. На свинги, просадки и форму траектории это не влияет.",
  },
  "cash.group.riskLine": { en: "Risk line", ru: "Линия риска" },
  "cash.risk.threshold.label": {
    en: "Threshold (BB)",
    ru: "Порог (BB)",
  },
  "cash.risk.hint": {
    en: "Used by the odds card and the touch-risk pill. It marks the bankroll depth that counts as properly underwater for this plan.",
    ru: "Используется в карточке шансов и в risk-плашке. Это глубина банкролла, с которой для этого плана начинается уже настоящая подводная зона.",
  },
  "cash.run": { en: "Run simulation", ru: "Запустить симуляцию" },
  "cash.running": { en: "Running…", ru: "Считаем…" },
  "cash.hero.expected": { en: "Expected EV", ru: "Ожидаемый EV" },
  "cash.hero.expected.subHourly": {
    en: "{hourly} at {hands} hands/hour",
    ru: "{hourly} при темпе {hands} раздач/час",
  },
  "cash.hero.expected.subDistance": {
    en: "Pure expectation over the chosen distance.",
    ru: "Чистое ожидание на выбранной дистанции.",
  },
  "cash.hero.typical": { en: "Typical finish", ru: "Типичный финал" },
  "cash.hero.typical.subRange": {
    en: "Middle 90%: {lo} to {hi}",
    ru: "Средние 90%: от {lo} до {hi}",
  },
  "cash.hero.finishUp": { en: "Finish up", ru: "Финиш в плюс" },
  "cash.hero.finishUp.subLoss": {
    en: "Finish below zero: {pct}",
    ru: "Финиш ниже нуля: {pct}",
  },
  "cash.hero.drawdown": { en: "P95 drawdown", ru: "P95 просадки" },
  "cash.hero.drawdown.subMedian": {
    en: "Median drawdown: {value}",
    ru: "Медианная просадка: {value}",
  },
  "cash.hero.breakeven": {
    en: "Median breakeven stretch",
    ru: "Медианная полоса в ноль",
  },
  "cash.hero.breakeven.subRecovery": {
    en: "Recovery p90 (recovered runs): {recovery} · unrecovered: {share}",
    ru: "Восстановление p90 (среди восстановившихся): {recovery} · не отмазались: {share}",
  },
  "cash.stats.hourlyEvUsd": { en: "EV / hour", ru: "EV / час" },
  "cash.stats.rakeNotModelled": {
    en: "Rake and rakeback are not modelled while Rakeback is off: the winrate is used as entered, so there are no rake or rakeback totals to show.",
    ru: "Пока Рейкбек выключен, рейк и рейкбек не моделируются: винрейт берётся как введён, поэтому итогов по рейку и рейкбеку нет.",
  },
  "cash.stats.meanRakePaidBb": {
    en: "Rake paid ({unit})",
    ru: "Заплачено рейка ({unit})",
  },
  "cash.stats.meanRbEarnedBb": {
    en: "RB earned ({unit})",
    ru: "Рейкбек получен ({unit})",
  },
  "cash.axis.bb": { en: "BB", ru: "BB" },
  "cash.axis.usd": { en: "$", ru: "$" },
  "cash.axis.hands": { en: "hands", ru: "раздачи" },
  "cash.handCount": { en: "{n} {_hand}", ru: "{n} {_hand}" },
  "cash.axis.count": { en: "count", ru: "частота" },
  "cash.axis.share": { en: "% of paths", ru: "% траекторий" },
  "cash.axis.samples": { en: "samples", ru: "сэмплы" },
  "cash.axis.winrate": { en: "bb/100", ru: "bb/100" },
  "cash.unit.bb": { en: "BB", ru: "BB" },
  "cash.unit.usd": { en: "$", ru: "$" },
  "cash.unit.perHour": { en: "/h", ru: "/час" },
  "cash.toolbar.runs": { en: "Runs", ru: "Раны" },
  "cash.toolbar.units": { en: "Units", ru: "Единицы" },
  "cash.chart.trajectory.title": {
    en: "Bankroll trajectory",
    ru: "Траектория банкролла",
  },
  "cash.chart.trajectory.note": {
    en: "Thin lines are individual runs. Colored rails show where the bulk of honest sessions usually lives. The dashed line marks {threshold}.",
    ru: "Тонкие линии — отдельные раны. Цветные рельсы показывают, где обычно живёт основная масса честных сессий. Пунктиром отмечен порог {threshold}.",
  },
  "cash.chart.trajectory.bankrollBb": {
    en: "Bankroll (BB)",
    ru: "Банкролл (BB)",
  },
  "cash.chart.trajectory.bankrollUsd": {
    en: "Bankroll ($)",
    ru: "Банкролл ($)",
  },
  "cash.chart.trajectory.finalBankroll": {
    en: "Final bankroll",
    ru: "Финальный банкролл",
  },
  "cash.chart.trajectory.runLabel": { en: "Run {n}", ru: "Ран {n}" },
  "cash.chart.trajectory.legend.bands": {
    en: "70 / 90 / 95% intervals",
    ru: "интервалы 70 / 90 / 95%",
  },
  "cash.chart.trajectory.kind.ev": {
    en: "reference line for the expected winrate (EV slope)",
    ru: "опорная линия ожидаемого винрейта (наклон EV)",
  },
  "cash.chart.trajectory.kind.risk": {
    en: "your risk line: the bankroll threshold from the inputs",
    ru: "твоя линия риска: порог банкролла из параметров",
  },
  "cash.chart.final.title": {
    en: "Final bankroll distribution",
    ru: "Распределение финального BR",
  },
  "cash.chart.drawdown.title": { en: "Max drawdown", ru: "Max просадка" },
  "cash.chart.odds.title": {
    en: "Odds over distance",
    ru: "Шансы по дистанции",
  },
  "cash.chart.odds.note": {
    en: "The pills show the odds at the end of the chosen distance. The lines show how often you are above zero or already below {threshold} earlier along the way.",
    ru: "Плашки показывают шансы к концу выбранной дистанции. Линии показывают, как часто ты уже выше нуля или уже ниже {threshold} по дороге.",
  },
  "cash.chart.breakeven.title": {
    en: "Longest breakeven stretch",
    ru: "Самая длинная безоткатная полоса",
  },
  "cash.chart.breakeven.note": {
    en: "Longest stretch spent below the previous bankroll peak. X-axis is hands, not BB.",
    ru: "Самая длинная серия ниже предыдущего пика банкролла. По оси X здесь раздачи, а не BB.",
  },
  "cash.chart.recovery.title": {
    en: "Recovery time after deepest drawdown",
    ru: "Время восстановления после самой глубокой просадки",
  },
  "cash.chart.recovery.note": {
    en: "How long it takes to climb back from the deepest drawdown to breakeven. Only recovered paths are shown; unrecovered share stays in the risk panel.",
    ru: "Сколько раздач нужно, чтобы вернуться из самой глубокой просадки к breakeven. Здесь только восстановившиеся траектории; доля невосстановившихся остаётся в блоке рисков.",
  },
  "cash.chart.recovery.empty": {
    en: "No run climbed back from its deepest drawdown within this distance, so there are no recovery times to chart.",
    ru: "За эту дистанцию ни одна траектория не вернулась из самой глубокой просадки, так что строить времена восстановления не из чего.",
  },
  "cash.chart.recovery.noDrawdown": {
    en: "No run ever fell below its previous peak, so there was no drawdown to recover from.",
    ru: "Ни одна траектория ни разу не опустилась ниже своего прежнего пика, так что отыгрывать было нечего.",
  },
  "cash.chart.breakeven.empty": {
    en: "No run ever spent a hand below its previous peak, so there is no breakeven stretch to chart.",
    ru: "Ни одна траектория ни разу не опускалась ниже своего прежнего пика, так что полос в ноль нет.",
  },
  "cash.chart.convergence.title": {
    en: "Monte Carlo convergence",
    ru: "Сходимость Monte Carlo",
  },
  "cash.chart.convergence.note": {
    en: "Running mean winrate as simulations accumulate. Thin rails show the current 95% confidence band of the estimate.",
    ru: "Бегущее среднее winrate по мере накопления симуляций. Тонкие границы показывают текущий 95% доверительный коридор оценки.",
  },
  "cash.section.streaks.title": {
    en: "How the pain usually looks",
    ru: "Как обычно выглядит боль",
  },
  "cash.section.streaks.note": {
    en: "Cash is rarely about one brutal point. It is more often long stretches spent below the previous peak and the time needed to climb back.",
    ru: "В кэше боль чаще не в одной точке, а в длинных кусках ниже прошлого пика и во времени, нужном чтобы отмазаться.",
  },
  "cash.section.mix.title": {
    en: "Where the mix comes from",
    ru: "Из чего собирается микс",
  },
  "cash.section.mix.note": {
    en: "Built from the same exact row hand budget the engine used. Helps you see which rows bring the hands, the swing, the rake, and the rakeback.",
    ru: "Собрано из того же точного бюджета раздач по строкам, который использовал движок. Видно, какие строки приносят объём, swing, рейк и рейкбек.",
  },
  "cash.mix.metric.hands": {
    en: "Hands",
    ru: "Доля раздач",
  },
  "cash.mix.metric.swing": {
    en: "Swing share",
    ru: "Доля свинга",
  },
  "cash.mix.metric.rake": {
    en: "Rake paid",
    ru: "Уплаченный рейк",
  },
  "cash.mix.metric.rb": {
    en: "RB earned",
    ru: "RB получен",
  },
  "cash.mix.expectedEv": {
    en: "Expected EV",
    ru: "Ожидаемый EV",
  },
  "cash.mix.rowFallback": {
    en: "Row {index}",
    ru: "Строка {index}",
  },
  "cash.section.economics.title": {
    en: "Economics",
    ru: "Экономика",
  },
  "cash.section.economics.note": {
    en: "Useful for rake and RB sanity-checks. These numbers shift expectation more than they change the feel of the graph.",
    ru: "Полезно для sanity-check по рейку и рейкбеку. Эти цифры сильнее двигают ожидание, чем ощущение самого графика.",
  },
  "cash.section.diagnostics.title": {
    en: "Simulation diagnostics",
    ru: "Диагностика симуляции",
  },
  "cash.section.diagnostics.note": {
    en: "This block is about Monte Carlo noise, not about your real cash-game risk. Keep it below the main story.",
    ru: "Этот блок про шум Монте-Карло, а не про твой реальный кэш-риск. Держим его ниже главной истории.",
  },
  "cash.summary.p05": { en: "P05", ru: "P05" },
  "cash.summary.median": { en: "Median", ru: "Медиана" },
  "cash.summary.p95": { en: "P95", ru: "P95" },
  "cash.summary.recoveryMedian": {
    en: "Median recovery (recovered runs)",
    ru: "Медиана восстановления (среди восстановившихся)",
  },
  "cash.summary.recoveryMedian.tip": {
    en: "Median over the runs that got back to the peak before their deepest drawdown within this distance. The Unrecovered pill is a share of all runs: those that never got back. Runs that never fell below a peak are left out of the median and count for Unrecovered only among all runs. When Unrecovered is above 50%, the median recovery of the runs with a drawdown is longer than the distance.",
    ru: "Медиана только по траекториям, которые за эту дистанцию вернулись к пику перед своей самой глубокой просадкой. «Не отмазались» — доля от всех траекторий: тех, что так и не вернулись. Траектории, которые ни разу не опускались ниже пика, в медиану не входят, а для «Не отмазались» считаются только среди всех траекторий. Если «Не отмазались» выше 50%, медиана восстановления среди траекторий с просадкой длиннее дистанции.",
  },
  "cash.summary.unrecovered": { en: "Unrecovered", ru: "Не отмазались" },
  "cash.summary.tipToggle": {
    en: "what this means",
    ru: "что это значит",
  },
  "cash.summary.oddsUp": {
    en: "Above 0 BB",
    ru: "Выше 0 BB",
  },
  "cash.summary.oddsBelowThresholdNow": {
    en: "Now ≤ {threshold}",
    ru: "Сейчас ≤ {threshold}",
  },
  "cash.summary.probBelowThresholdEver": {
    en: "Ever ≤ {threshold}",
    ru: "Хотя бы раз ≤ {threshold}",
  },
  "cash.summary.probBelowThresholdEver.tip": {
    en: "Finite-horizon risk: the share of paths that touched the threshold WITHIN this sample's hand count. It underestimates long-run risk on short samples — for the forever-play figure see RoR (∞ horizon).",
    ru: "Риск на конечной дистанции: доля путей, коснувшихся порога В ПРЕДЕЛАХ числа рук этого сэмпла. На коротких выборках занижает долгосрочный риск — для «играем вечно» смотри RoR (∞ горизонт).",
  },
  "cash.summary.riskOfRuinAsymptotic": {
    en: "RoR (∞ horizon)",
    ru: "RoR (∞ горизонт)",
  },
  "cash.summary.riskOfRuinAsymptotic.tip": {
    en: "Closed-form infinite-horizon risk of ruin for this edge and variance (Galfond's exp(−2·BR·wr/sd²)). It is the asymptote if the same winrate/variance played forever; the 'Ever ≤' number is just what this finite sample happened to show.",
    ru: "Аналитический риск разорения на бесконечной дистанции для данного эджа и дисперсии (формула Гэлфонда exp(−2·БР·wr/sd²)). Это асимптота, если тот же винрейт/дисперсия играют вечно; число «Хотя бы раз ≤» — лишь то, что показала конечная выборка.",
  },
  "cash.summary.riskOfRuinAsymptotic.tip.mix": {
    en: "Closed-form infinite-horizon risk of ruin exp(−2·BR·μ/σ²) where μ and σ² are the hand-share-weighted per-hand drift and variance of the whole mix in reference BB — an aggregate, not any single row's Galfond figure. It is the asymptote if this exact mix played forever; the 'Ever ≤' number is just what this finite sample happened to show.",
    ru: "Аналитический риск разорения на бесконечной дистанции exp(−2·БР·μ/σ²), где μ и σ² — взвешенные по доле раздач дрейф и дисперсия на раздачу всего микса в референсных BB — агрегат, а не формула Гэлфонда для одной строки. Это асимптота, если ровно этот микс играет вечно; число «Хотя бы раз ≤» — лишь то, что показала конечная выборка.",
  },
  "cash.summary.riskOfRuinAsymptotic.tip.wrUncertainty": {
    en: "With a winrate uncertainty set, the formula is averaged over the possible true winrates; at zero or below, ruin is certain.",
    ru: "Если задана погрешность винрейта, формула усреднена по возможным настоящим винрейтам; при винрейте не выше нуля разорение неизбежно.",
  },
  "cash.section.assumptions.title": {
    en: "Model assumptions",
    ru: "Допущения модели",
  },
  "cash.section.assumptions.note": {
    en: "What this engine does and does not model. Read before trusting a tail number.",
    ru: "Что этот движок моделирует, а что нет. Прочти, прежде чем верить хвостовой цифре.",
  },
  "cash.assumptions.model": {
    en: "Per-hand Normal random walk: BR[i+1] = BR[i] + wr/100 + rb/100 + (sd/10)·N(0,1). Winrate and SD are taken in bb/100 and scaled to one hand (SD by √100).",
    ru: "Нормальное случайное блуждание по раздачам: BR[i+1] = BR[i] + wr/100 + rb/100 + (sd/10)·N(0,1). Винрейт и SD берутся в bb/100 и масштабируются на одну раздачу (SD через √100).",
  },
  "cash.assumptions.independence": {
    en: "Hands are independent and identically distributed: no tilt, no table or session correlation, no stake changes in response to the bankroll, no tails heavier than the Normal.",
    ru: "Раздачи независимы и одинаково распределены: нет тильта, корреляции между столами и сессиями, смены лимита в ответ на банкролл и хвостов тяжелее нормальных.",
  },
  "cash.assumptions.rakeback": {
    en: "Rakeback is a deterministic add accrued smoothly per hand (contributed rake × advertised RB % × PVI). The horizon total matches 100-hand payouts exactly; only the trajectory shape is smoother.",
    ru: "Рейкбек — детерминированная добавка, начисляемая равномерно каждую раздачу (внесённый рейк × заявленный RB % × PVI). Итог за дистанцию совпадает с выплатами по 100 раздач; ровнее только форма траектории.",
  },
  "cash.assumptions.mix": {
    en: "Stake mix: rows interleave in fixed {block}-hand blocks on a deterministic schedule, each row owning round(share × hands) hands; every rate is rescaled to the reference {bb}.",
    ru: "Микс лимитов: строки чередуются фиксированными блоками по {block} раздач по детерминированному расписанию, каждая строка получает round(доля × раздачи) раздач; все ставки пересчитаны в референсный {bb}.",
  },
  "cash.error.run": {
    en: "Cash simulation failed: {detail}. Fix the inputs or run again — the worker pool has been reset.",
    ru: "Симуляция кэша не удалась: {detail}. Проверь параметры или запусти снова — пул воркеров сброшен.",
  },
  "cash.error.workerStart": {
    en: "the worker did not start or stopped unexpectedly",
    ru: "воркер не запустился или неожиданно остановился",
  },
  // Cash scenarios & quick templates
  "cash.scenarios.label": { en: "Scenarios", ru: "Сценарии" },
  "cash.scenarios.choose": { en: "Load scenario", ru: "Выбрать сценарий" },
  "cash.scenarios.reset": { en: "Reset", ru: "Сброс" },
  "cash.scenario.nl50.name": { en: "NL50 Regular", ru: "NL50 Регуляр" },
  "cash.scenario.nl50.desc": {
    en: "5 bb/100, SD 95, 100k hands, 30% RB (0.9 PVI)",
    ru: "5 bb/100, SD 95, 100k раздач, 30% RB (0.9 PVI)",
  },
  "cash.scenario.nl100.name": { en: "NL100 Grinder", ru: "NL100 Гриндер" },
  "cash.scenario.nl100.desc": {
    en: "4 bb/100, SD 100, 150k hands, 35% RB (0.85 PVI)",
    ru: "4 bb/100, SD 100, 150k раздач, 35% RB (0.85 PVI)",
  },
  "cash.scenario.mix.name": { en: "NL100 + NL200 Shot Mix", ru: "Микс NL100 + NL200 (шоты)" },
  "cash.scenario.mix.desc": {
    en: "70% NL100 (4.5 bb/100) + 30% NL200 (2.5 bb/100), 100k hands",
    ru: "70% NL100 (4.5 bb/100) + 30% NL200 (2.5 bb/100), 100k раздач",
  },
  "cash.scenario.nl500.name": { en: "NL500 High Stakes", ru: "NL500 Хайстейкс" },
  "cash.scenario.nl500.desc": {
    en: "2.5 ± 1.5 bb/100 uncertainty, SD 112, 40% RB",
    ru: "2.5 ± 1.5 bb/100 неопределённость, SD 112, 40% RB",
  },
  "cash.scenario.plo100.name": { en: "PLO100 Swing Machine", ru: "PLO100 Качели" },
  "cash.scenario.plo100.desc": {
    en: "6 bb/100, SD 150, 100k hands, 50 BI risk line",
    ru: "6 bb/100, SD 150, 100k раздач, порог 50 BI",
  },
  "cash.scenario.micro.name": { en: "NL10 High-Rake Grind", ru: "NL10 Высокий рейк" },
  "cash.scenario.micro.desc": {
    en: "3 bb/100, 11 bb/100 rake, 25% RB, 700 h/h",
    ru: "3 bb/100, рейк 11 bb/100, 25% RB, 700 раздач/ч",
  },
  "cash.scenario.stress.name": { en: "Marginal Edge Stress", ru: "Стресс-тест тонкого эджа" },
  "cash.scenario.stress.desc": {
    en: "1.5 ± 1.5 bb/100, SD 105, 200k hands — how long pain lasts",
    ru: "1.5 ± 1.5 bb/100, SD 105, 200k раздач — сколько длится боль",
  },
  // Cash presets, sharing & export
  "cash.presets.label": { en: "Saved cash presets", ru: "Сохранённые кэш-пресеты" },
  "cash.presets.save": { en: "+ Save current", ru: "+ Сохранить текущий" },
  "cash.presets.prompt": { en: "Preset name:", ru: "Название пресета:" },
  "cash.presets.empty": {
    en: "No saved cash presets yet. Save your regular setup to reload it in one click.",
    ru: "Сохранённых кэш-пресетов пока нет. Сохрани свой рабочий сетап, чтобы возвращаться к нему в один клик.",
  },
  "cash.presets.delete": { en: "Delete preset", ru: "Удалить пресет" },
  "cash.share.copy": { en: "Copy link", ru: "Скопировать ссылку" },
  "cash.share.copied": { en: "Link copied", ru: "Ссылка скопирована" },
  "cash.share.invalid": {
    en: "The shared cash link could not be decoded — showing your local inputs instead.",
    ru: "Не удалось прочитать кэш-ссылку — показаны твои локальные параметры.",
  },
  "cash.export.csv": { en: "Copy CSV", ru: "Скопировать CSV" },
  "cash.export.csvCopied": { en: "CSV copied", ru: "CSV скопирован" },
  // Cash input upgrades
  "cash.seed.new": { en: "New seed", ru: "Новый сид" },
  "cash.wrStdErr.label": { en: "Winrate uncertainty SE (bb/100)", ru: "Погрешность WR (bb/100)" },
  "cash.wrStdErr.hint": {
    en: "0 = exact known winrate. >0 draws each career's true winrate from N(wr, σ²) — reflects not knowing your real edge.",
    ru: "0 = точный известный винрейт. >0 разыгрывает истинный WR каждой карьеры из N(wr, σ²) — отражает незнание реального эджа.",
  },
  "cash.stakes.normalize": { en: "Normalize shares → 1.00", ru: "Нормировать доли → 1.00" },
  "cash.stakes.duplicate": { en: "Duplicate", ru: "Дублировать" },
  "cash.stakes.quickAdd": { en: "Quick add:", ru: "Быстро добавить:" },
  "cash.stage.simulating": { en: "Simulating hands…", ru: "Симулируем раздачи…" },
  "cash.stage.building": { en: "Computing envelopes & stats…", ru: "Считаем коридоры и статистику…" },
  "cash.stop": { en: "Stop", ru: "Стоп" },
  "cash.done.summary": {
    en: "Done in {ms} · {sims} sims × {hands} · EV {ev} · Finish up {up}",
    ru: "Готово за {ms} · {sims} сим. × {hands} · EV {ev} · В плюс {up}",
  },
  "cash.done.withRb": { en: "rakeback included", ru: "с учётом рейкбека" },
  "cash.staleNotice": {
    en: "Inputs changed since this run — press Run (or Ctrl/⌘+Enter) to recalculate.",
    ru: "Параметры изменились после этого расчёта — нажми «Запустить» (или Ctrl/⌘+Enter), чтобы пересчитать.",
  },
  "cash.shortcutHint": { en: "Ctrl/⌘+Enter", ru: "Ctrl/⌘+Enter" },
  // Cash sanity warnings
  "cash.sanity.nonPositiveWinrate": {
    en: "Effective winrate (including rakeback) is ≤ 0 bb/100 — asymptotic Risk of Ruin is 100%.",
    ru: "Итоговый винрейт (с учётом рейкбека) ≤ 0 bb/100 — асимптотический риск разорения равен 100%.",
  },
  "cash.sanity.extremeSd": {
    en: "SD > 200 bb/100 is beyond typical PLO/deep-stack variance — double-check the value.",
    ru: "SD > 200 bb/100 выше типичной дисперсии даже для PLO/глубоких стеков — проверь значение.",
  },
  "cash.sanity.zeroShareRow": {
    en: "At least one stake row has 0 hand share and will not be played.",
    ru: "Как минимум у одной строки микса доля раздач равна 0 — она не будет разыгрываться.",
  },
  "cash.sanity.rakeEnabledZeroRb": {
    en: "Rakeback is turned on, but contributed rake or RB % is 0 — RB adds 0 bb/100.",
    ru: "Рейкбек включён, но рейк или RB % равны 0 — рейкбек добавляет 0 bb/100.",
  },
  "cash.sanity.wrUncertaintyWide": {
    en: "Winrate uncertainty ±σ is at least as wide as your expected winrate — a large share of simulated careers will have a negative true edge.",
    ru: "Неопределённость винрейта ±σ не меньше самого винрейта — заметная доля симулируемых карьер окажется с минусовым истинным эджем.",
  },
  // Cash planning panel (Convergence + Prove Edge)
  "cash.planning.title": { en: "Sample-size & Prove-Edge Planner", ru: "Планировщик дистанции и доказательства эджа" },
  "cash.planning.desc": {
    en: "Exact closed-form confidence intervals and hands needed to statistically prove your winrate > 0.",
    ru: "Точные аналитические доверительные интервалы и число раздач, чтобы статистически доказать винрейт > 0.",
  },
  "cash.planning.ciLabel": { en: "Confidence", ru: "Доверительный уровень" },
  "cash.planning.convTitle": { en: "Observed winrate spread by distance", ru: "Разброс видимого винрейта по дистанции" },
  "cash.planning.convSub": {
    en: "At effective {wr} bb/100 and SD {sd} bb/100 ({ci}% CI).",
    ru: "При итоговом {wr} bb/100 и SD {sd} bb/100 ({ci}% ДИ).",
  },
  "cash.planning.col.hands": { en: "Hands", ru: "Раздач" },
  "cash.planning.col.ev": { en: "Expected EV", ru: "Ожидаемый EV" },
  "cash.planning.col.band": { en: "±Spread (bb/100)", ru: "±Разброс (bb/100)" },
  "cash.planning.col.interval": { en: "Observed WR range", ru: "Коридор WR" },
  "cash.planning.col.probUp": { en: "P(Profit)", ru: "P(В плюс)" },
  "cash.planning.proveTitle": { en: "Hands to prove edge (> 0)", ru: "Сколько раздач нужно, чтобы доказать плюс" },
  "cash.planning.proveSub": {
    en: "Two-sided {ci}% bar above zero with {ci}% detection power, plus asymptotic RoR bankrolls at SD {sd} bb/100.",
    ru: "Двусторонний порог {ci}% выше нуля при мощности {ci}%, плюс асимптотические банкроллы под RoR при SD {sd} bb/100.",
  },
  "cash.planning.col.wr": { en: "True WR", ru: "Истинный WR" },
  "cash.planning.col.hours": { en: "Hours", ru: "Часов" },
  "cash.planning.col.br5": { en: "BR (5% RoR)", ru: "БР (5% RoR)" },
  "cash.planning.col.br1": { en: "BR (1% RoR)", ru: "БР (1% RoR)" },
  // Cash results parity upgrades
  "cash.results.includeRb": { en: "Include rakeback", ru: "Учитывать рейкбек" },
  "cash.results.includeRbNote": {
    en: "Off recalculates the same hands without rakeback: EV, chances, drawdowns, streaks and bankroll.",
    ru: "Без галочки те же раздачи пересчитываются без рейкбека: EV, шансы, просадки, стрики и банкролл.",
  },
  "cash.results.rbExcluded": {
    en: "Rakeback is excluded: the same hands are recalculated without it.",
    ru: "Рейкбек не учтён: те же раздачи пересчитаны без него.",
  },
  "cash.results.rbPending": {
    en: "The figures below still include rakeback: the recalculation without it is not ready yet.",
    ru: "Цифры ниже пока с рейкбеком: пересчёт без него ещё не готов.",
  },
  "cash.results.rbFailed": {
    en: "Could not recalculate without rakeback: {detail}. The figures below include it.",
    ru: "Не удалось пересчитать без рейкбека: {detail}. Цифры ниже с ним.",
  },
  "cash.results.bankrollTitle": { en: "Bankroll & Risk Sizing", ru: "Банкролл и риск-менеджмент" },
  "cash.results.bankrollNote": {
    en: "Exact infinite-horizon Brownian bankrolls alongside finite-horizon empirical requirements for this sample.",
    ru: "Точные банкроллы для бесконечной дистанции рядом с эмпирическими требованиями на выбранной дистанции.",
  },
  "cash.results.wrUncertaintyNote": {
    en: "The ∞ figures allow for the winrate uncertainty: the chance that your true winrate is zero or below is {p}. When that is not under the target risk, no bankroll is enough and the row shows ∞. Kelly ignores this uncertainty.",
    ru: "Цифры для ∞ учитывают погрешность винрейта: шанс, что настоящий винрейт не выше нуля, — {p}. Если он не ниже целевого риска, не хватит никакого банкролла, и в строке стоит ∞. Келли эту погрешность не учитывает.",
  },
  "cash.results.br.ror1": { en: "1% RoR (∞)", ru: "1% RoR (∞)" },
  "cash.results.br.ror5": { en: "5% RoR (∞)", ru: "5% RoR (∞)" },
  "cash.results.br.ror10": { en: "10% RoR (∞)", ru: "10% RoR (∞)" },
  "cash.results.br.emp1": { en: "1% RoR (horizon)", ru: "1% RoR (дистанция)" },
  "cash.results.br.emp5": { en: "5% RoR (horizon)", ru: "5% RoR (дистанция)" },
  "cash.results.br.kelly": { en: "Full Kelly BR (σ²/μ)", ru: "Полный Келли (σ²/μ)" },
  "cash.results.br.halfKelly": { en: "Half Kelly BR", ru: "Половинный Келли" },
  "cash.results.br.neverBelowZero": { en: "Never dipped below 0", ru: "Не уходили ниже 0" },
  "cash.results.br.upNeverRisk": { en: "Up & never ≤ risk line", ru: "В плюс и не ≤ порога" },
  "cash.results.advancedTitle": { en: "Distribution & Risk Ratios", ru: "Моменты распределения и коэффициенты" },
  "cash.results.advancedNote": {
    en: "Moments, tail risk (VaR/CVaR 95%), and Monte Carlo precision across all simulated careers.",
    ru: "Моменты, хвостовой риск (VaR/CVaR 95%) и точность Монте-Карло по всем симулированным карьерам.",
  },
  "cash.results.stat.effWr": { en: "Effective WR", ru: "Итоговый WR" },
  "cash.results.stat.effSd": { en: "Effective SD", ru: "Итоговый SD" },
  "cash.results.stat.mcSe": { en: "MC SE (WR)", ru: "Ош. Монте-Карло (WR)" },
  "cash.results.stat.sharpe": { en: "Sharpe", ru: "Шарп" },
  "cash.results.stat.sortino": { en: "Sortino", ru: "Сортино" },
  "cash.results.stat.skew": { en: "Skewness", ru: "Асимметрия" },
  "cash.results.stat.kurt": { en: "Excess kurtosis", ru: "Эксцесс" },
  "cash.results.stat.var95": { en: "VaR 95%", ru: "VaR 95%" },
  "cash.results.stat.cvar95": { en: "CVaR 95% (tail avg)", ru: "CVaR 95% (ср. хвоста)" },
  "cash.results.stat.ddP99": { en: "P99 drawdown", ru: "P99 просадки" },
  "cash.results.stat.ddWorst": { en: "Worst drawdown", ru: "Худшая просадка" },
  "cash.results.swingsTitle": { en: "Extreme Swings Catalog", ru: "Каталог экстремальных свингов" },
  "cash.results.swingsNote": {
    en: "Top 3 deepest downswings and top 3 largest run-ups across all simulated careers.",
    ru: "Топ-3 самых глубоких даунсвинга и топ-3 крупнейших апсвинга по всем симулированным карьерам.",
  },
  "cash.results.swings.down": { en: "Top 3 Downswings", ru: "Топ-3 даунсвинга" },
  "cash.results.swings.up": { en: "Top 3 Upswings", ru: "Топ-3 апсвинга" },
  "cash.results.swings.run": { en: "Run", ru: "Ран" },
  "cash.results.swings.depth": { en: "Depth", ru: "Глубина" },
  "cash.results.swings.height": { en: "Run-up", ru: "Апсвинг" },
  "cash.results.swings.final": { en: "Final", ru: "Финал" },
  "cash.results.swings.be": { en: "Max BE", ru: "Макс. ноль" },
  "cash.results.swings.rec": { en: "Recovery", ru: "Выход" },
  "cash.results.swings.unrec": { en: "Unrecovered", ru: "Не вышел" },
  // Cash trajectory & chart controls
  "cash.toolbar.showRiskLine": { en: "Risk line", ru: "Линия риска" },
  "cash.toolbar.showExtremes": { en: "Best / Worst", ru: "Лучший / Худший" },
  "cash.toolbar.style": { en: "Style", ru: "Стиль" },
  "cash.chart.trajectory.bestRun": { en: "Best run #{n}", ru: "Лучший ран #{n}" },
  "cash.chart.trajectory.worstRun": { en: "Worst run #{n}", ru: "Худший ран #{n}" },
  "cash.chart.trajectory.zero": { en: "Zero line (0)", ru: "Нулевая линия (0)" },
  "cash.chart.trajectory.kind.extreme": { en: "all-sample extreme career", ru: "экстремальная карьера из всех" },
  "cash.chart.trajectory.kind.zero": { en: "breakeven reference", ru: "опорная линия нуля" },
  "cash.chart.hist.range": { en: "Range", ru: "Диапазон" },
  "cash.chart.hist.share": { en: "Share", ru: "Доля" },
  "cash.chart.hist.count": { en: "Runs", ru: "Ранов" },
  "cash.chart.hist.cum": { en: "Cumulative ≤", ru: "Накопленно ≤" },
  "cash.chart.odds.legendUp": { en: "Above 0 (in profit)", ru: "Выше 0 (в плюсе)" },
  "cash.chart.odds.legendRisk": { en: "Below {threshold} now", ru: "Ниже {threshold} сейчас" },
  "cash.chart.conv.legendMean": { en: "Running mean WR", ru: "Бегущее среднее WR" },
  "cash.chart.conv.ci": { en: "95% CI", ru: "95% ДИ" },
  "cash.chart.conv.legendBand": { en: "95% MC confidence band", ru: "95% ДИ Монте-Карло" },
  "cash.chart.conv.legendTarget": { en: "Theoretical EV WR", ru: "Теоретический EV WR" },
  "cash.assumptions.wrUncertainty": {
    en: "Winrate uncertainty ±{sigma} bb/100: each career draws a persistent shift Δwr ~ N(0, σ²) added to every stake row (scaled to reference BB).",
    ru: "Неопределённость винрейта ±{sigma} bb/100: каждая карьера получает постоянный сдвиг Δwr ~ N(0, σ²) ко всем строкам (в масштабе базового BB).",
  },
  "chart.brLeaderboardObserved.title": {
    en: "BR leaderboard promo",
    ru: "Промо-лидерборд BR",
  },
  "chart.brLeaderboardObserved.sub": {
    en: "{tourneysPerDay} BR/day across {days} active days",
    ru: "{tourneysPerDay} BR в день на {days} активных дней",
  },
  "chart.brLeaderboardObserved.tip": {
    en: "Observed mode reconstructs effective leaderboard promo from profile totals and ResultHub-style points. This is not a daily rank simulation.",
    ru: "Observed-режим восстанавливает эффективное лидербордное промо по totals из профиля и ResultHub-поинтам. Это не симуляция дневного ранга.",
  },
  "chart.brLeaderboardObserved.note": {
    en: "An empirical promo estimate for the current BR volume, not a day-by-day cashflow model. It is always in the expected profit; while \"with LB cashflow\" is ticked (the default) the trajectories, the profit distribution, the mean and the chance to be up also add it as a straight line per tournament. Drawdowns, streaks and risk of ruin leave it out.",
    ru: "Эмпирическая оценка промо для текущего BR-объёма, а не модель выплат по дням. В ожидаемый профит оно входит всегда; пока стоит галка «с LB-промо в графиках» (по умолчанию стоит), траектории, распределение профита, среднее и шанс плюса тоже прибавляют его ровной линией за турнир. В просадки, стрики и риск разорения оно не входит.",
  },
  "chart.brLeaderboardManual.tip": {
    en: "Manual mode applies the expected leaderboard dollars per tournament directly to the current BR volume. Use it for target-limit planning before you have observed distance there.",
    ru: "Manual-режим напрямую применяет ожидаемые лидербордные доллары за турнир к текущему BR-объёму. Это режим планирования нужного лимита до появления своей дистанции на нём.",
  },
  "chart.brLeaderboardManual.note": {
    en: "A deterministic EV projection of the promo, not a daily rank simulation. It is always in the expected profit; while \"with LB cashflow\" is ticked (the default) the trajectories, the profit distribution, the mean and the chance to be up also add it as a straight line per tournament. Drawdowns, streaks and risk of ruin leave it out.",
    ru: "Детерминированная EV-проекция промо, а не симуляция дневного ранга. В ожидаемый профит оно входит всегда; пока стоит галка «с LB-промо в графиках» (по умолчанию стоит), траектории, распределение профита, среднее и шанс плюса тоже прибавляют его ровной линией за турнир. В просадки, стрики и риск разорения оно не входит.",
  },
  "chart.brLeaderboardLookup.tip": {
    en: "Lookup mode converts pasted leaderboard days into an expected $/tournament by matching your target daily score against rank/prize rows.",
    ru: "Lookup-режим превращает импортированные дни лидерборда в ожидаемые $/турнир: целевые дневные очки матчятся к строкам место/приз.",
  },
  "chart.brLeaderboardLookup.note": {
    en: "A deterministic EV projection of the promo: it automates the rank/prize lookup, not opponent-volume uncertainty. It is always in the expected profit; while \"with LB cashflow\" is ticked (the default) the trajectories, the profit distribution, the mean and the chance to be up also add it as a straight line per tournament. Drawdowns, streaks and risk of ruin leave it out.",
    ru: "Детерминированная EV-проекция промо: она автоматизирует поиск места/приза, но не моделирует неопределённость объёма поля. В ожидаемый профит оно входит всегда; пока стоит галка «с LB-промо в графиках» (по умолчанию стоит), траектории, распределение профита, среднее и шанс плюса тоже прибавляют его ровной линией за турнир. В просадки, стрики и риск разорения оно не входит.",
  },
  "chart.brLeaderboardObserved.groupCurrent": {
    en: "Current BR sample",
    ru: "Текущий BR-сэмпл",
  },
  "chart.brLeaderboardObserved.groupObserved": {
    en: "Observed anchor",
    ru: "Наблюдаемый якорь",
  },
  "chart.brLeaderboardObserved.expectedPayout": {
    en: "Projected promo",
    ru: "Проекция промо",
  },
  "chart.brLeaderboardObserved.perTournament": {
    en: "Promo / tournament",
    ru: "Промо / турнир",
  },
  "chart.brLeaderboardObserved.perDay": {
    en: "Promo / day",
    ru: "Промо / день",
  },
  "chart.brLeaderboardObserved.currentPct": {
    en: "Of current buy-ins",
    ru: "От текущих бай-инов",
  },
  "chart.brLeaderboardObserved.currentAbi": {
    en: "Current ABI",
    ru: "Текущий ABI",
  },
  "chart.brLeaderboardObserved.currentVolume": {
    en: "BR tournaments",
    ru: "BR-турниры",
  },
  "chart.brLeaderboardObserved.currentVolumeDetail": {
    en: "{perDay}/day",
    ru: "{perDay}/день",
  },
  "chart.brLeaderboardObserved.observedPrizes": {
    en: "Observed LB prizes",
    ru: "Наблюдаемые LB-призы",
  },
  "chart.brLeaderboardObserved.observedTournaments": {
    en: "Observed tournaments",
    ru: "Наблюдаемые турниры",
  },
  "chart.brLeaderboardObserved.observedAbi": {
    en: "Reconstructed ABI",
    ru: "Восстановленный ABI",
  },
  "chart.brLeaderboardObserved.observedPct": {
    en: "Of observed buy-ins",
    ru: "От наблюдаемых бай-инов",
  },
  "chart.brLeaderboardObserved.observedPoints": {
    en: "Observed points",
    ru: "Наблюдаемые очки",
  },
  "chart.brLeaderboardObserved.rows": {
    en: "Current row allocation",
    ru: "Аллокация по текущим рядам",
  },
  "chart.brLeaderboardObserved.rowsSub": {
    en: "Projected promo distributed by current BR tournament counts.",
    ru: "Проекция промо, распределённая по текущим BR-строкам пропорционально числу турниров.",
  },
  "chart.brLeaderboardObserved.rowLine": {
    en: "{count} {_tournament} · buy-ins {buyIn} · promo {payout}",
    ru: "{count} {_tournament} · бай-ины {buyIn} · промо {payout}",
  },
  "chart.brLeaderboardObserved.observedMix": {
    en: "Observed stake mix",
    ru: "Наблюдаемый микс лимитов",
  },
  "chart.brLeaderboardObserved.observedMixLine": {
    en: "{points} pts · {share} share · ~{tournaments} {_tournament} · buy-ins {buyIn}",
    ru: "{points} очков · {share} доля · ~{tournaments} {_tournament} · бай-ины {buyIn}",
  },
  "chart.brLeaderboardManual.groupAnchor": {
    en: "Manual planning anchor",
    ru: "Ручной плановый якорь",
  },
  "chart.brLeaderboardManual.perTournament": {
    en: "Manual LB / tournament",
    ru: "Manual LB / турнир",
  },
  "chart.brLeaderboardManual.avgPrize": {
    en: "Avg daily prize",
    ru: "Средний приз / день",
  },
  "chart.brLeaderboardManual.targetPoints": {
    en: "Target score",
    ru: "Целевые очки",
  },
  "chart.brLeaderboardManual.days": {
    en: "Built-in days",
    ru: "Встроенные дни",
  },
  "chart.brLeaderboardManual.formula": {
    en: "Formula",
    ru: "Формула",
  },
  "chart.brLeaderboardManual.formulaValue": {
    en: "{perTournament} × {tournaments}",
    ru: "{perTournament} × {tournaments}",
  },
  "chart.brLeaderboardManual.anchorNote": {
    en: "Manual mode used {perTournament} per BR tournament over {tournaments} {_tournament}, adding {payout} of separate leaderboard EV.",
    ru: "Manual-режим взял {perTournament} за BR-турнир на {tournaments} {_tournament} и добавил {payout} отдельного leaderboard EV.",
  },
  "chart.brLeaderboardLookup.groupAnchor": {
    en: "Leaderboard lookup anchor",
    ru: "Якорь по таблицам лидерборда",
  },
  "chart.brLeaderboardLookup.perTournament": {
    en: "Lookup LB / tournament",
    ru: "Lookup LB / турнир",
  },
  "chart.brLeaderboardLookup.avgPrize": {
    en: "Avg daily prize",
    ru: "Средний приз / день",
  },
  "chart.brLeaderboardLookup.targetPoints": {
    en: "Target score",
    ru: "Целевые очки",
  },
  "chart.brLeaderboardLookup.targetDetail": {
    en: "{tournaments}/day × {points} pts",
    ru: "{tournaments}/день × {points} pts",
  },
  "chart.brLeaderboardLookup.days": {
    en: "Imported days",
    ru: "Импортированные дни",
  },
  "chart.brLeaderboardLookup.daysDetail": {
    en: "{paid} paid at target score",
    ru: "{paid} с призом на целевых очках",
  },
  "chart.brLeaderboardLookup.anchorNote": {
    en: "Lookup mode averaged {dailyPrize} per imported day across {days} days, converted it to {perTournament} per BR tournament, and added {payout} of separate leaderboard EV.",
    ru: "Lookup-режим усреднил {dailyPrize} в день по {days} импортированным дням, перевёл это в {perTournament} за BR-турнир и добавил {payout} отдельного leaderboard EV.",
  },
  "chart.brLeaderboard.directRb": {
    en: "Direct RB",
    ru: "Прямой RB",
  },
  "chart.brLeaderboard.meanPayout": {
    en: "LB promo",
    ru: "LB-промо",
  },
  "chart.brLeaderboardObserved.confidence.aligned": {
    en: "Confidence: aligned",
    ru: "Уверенность: профиль похож",
  },
  "chart.brLeaderboardObserved.confidence.approximate": {
    en: "Confidence: approximate",
    ru: "Уверенность: приблизительно",
  },
  "chart.brLeaderboardObserved.confidence.mismatch": {
    en: "Confidence: mismatch",
    ru: "Уверенность: профиль расходится",
  },
  "chart.brLeaderboardObserved.confidence.unknown": {
    en: "Confidence: unknown",
    ru: "Уверенность: неизвестно",
  },
  "chart.brLeaderboardObserved.confidence.abiDrift": {
    en: "ABI drift versus the observed anchor: {value}.",
    ru: "Сдвиг ABI относительно наблюдаемого якоря: {value}.",
  },
  "chart.brLeaderboardObserved.confidence.noAbiDrift": {
    en: "Not enough observed point mix to compare ABI.",
    ru: "Недостаточно наблюдаемого point-mix, чтобы сравнить ABI.",
  },
  "chart.brLeaderboardObserved.confidence.mismatchHint": {
    en: "The schedule's stake mix differs heavily from the observed nick. Either edit the rows to match the limits you actually grind, or switch the leaderboard mode to Manual / Lookup so the EV doesn't lean on the wrong anchor.",
    ru: "Микс лимитов в расписании заметно отличается от наблюдаемого ника. Либо подправь строки под лимиты, на которых реально играешь, либо переключи режим лидерборда на Manual / Lookup — иначе EV считается от неподходящего якоря.",
  },
  "chart.lbCashflow": {
    en: "with LB cashflow",
    ru: "с LB-промо в графиках",
  },
  "chart.lbCashflow.title": {
    en: "Fold the BR leaderboard EV into the trajectory + scalar mean / probProfit / VaR. Drawdown / streaks / risk-of-ruin stay game-only, as the engine computed them: the promo would make drawdowns shallower and risk of ruin lower, so those figures lean cautious, but recomputing them needs the raw path of every sample, which is not kept after the engine.",
    ru: "Включить EV лидерборда BR в траекторию + скаляры (среднее / шанс плюса / VaR). Просадки / стрики / RoR остаются game-only, как их посчитал движок: промо сделало бы просадки мельче, а риск разорения ниже, так что эти цифры осторожнее, но пересчёт требует траектории каждого сэмпла, которые после движка не хранятся.",
  },
  "cash.empty": {
    en: "Press Run to simulate the cash session.",
    ru: "Нажми «Запустить», чтобы посчитать кэш-сессию.",
  },

  "weakness.pd.intro": {
    en: "PrimeDope is useful as a baseline for one simple freezeout spot. As a tournament model it's too thin: a single paid-zone probability, almost no separate format structure, and almost no uncertainty model.",
    ru: "PrimeDope полезен как baseline для одного простого freezeout-спота. Но как турнирная модель он слишком тонкий: одна paid-zone вероятность, почти никакой отдельной структуры формата и почти нулевая модель неопределённости.",
  },
  "weakness.pd.section.text": {
    en: "Plain-text walk-through",
    ru: "Понятно текстом",
  },
  "weakness.pd.tag.finishes.title": {
    en: "It models the chance of cashing, not the shape of real finishes",
    ru: "Он моделирует шанс попасть в деньги, а не форму реальных финишей",
  },
  "weakness.pd.tag.finishes.body": {
    en: "After ROI calibration PrimeDope leaves a binary paid-shell: cashed or not. Inside the paid zone every place gets the same baseline probability. Real MTTs aren't shaped that way — min-cashes are common, final tables and top-3 finishes are rare, so drawdown depth and recovery time drift away from reality.",
    ru: "После калибровки ROI у PrimeDope остаётся бинарный paid-shell: попал в деньги или нет. Внутри оплачиваемой зоны все места получают одинаковую базовую вероятность. Реальные MTT так не устроены: мин-кэшей много, финалок и топ-3 мало, поэтому глубина просадок и время восстановления уезжают.",
  },
  "weakness.pd.tag.formats.title": {
    en: "It folds PKO and envelope formats into a freezeout problem",
    ru: "PKO и envelope-форматы он сводит к фризаутной задаче",
  },
  "weakness.pd.tag.formats.body": {
    en: "For us PKO is a separate bounty channel; Mystery and Battle Royale are separate envelope / jackpot tails. PrimeDope doesn't keep these channels separate, so it can't tell what part of swing comes from format and what from finish-PMF.",
    ru: "PKO у нас — отдельный bounty-channel; Mystery и Battle Royale — отдельные envelope / jackpot tails. PrimeDope не держит эти каналы по отдельности, поэтому не различает, какой кусок swing идёт от формата, а какой от finish-PMF.",
  },
  "weakness.pd.tag.roi.title": {
    en: "It treats ROI as known and almost stationary",
    ru: "Он считает ROI известным и почти стационарным",
  },
  "weakness.pd.tag.roi.body": {
    en: "It has no field variability, no per-tournament / per-session ROI noise, no drift / tilt layers, and no \"today the field is harder / I'm playing worse / mixed schedule\" model at all. Fine for a back-of-the-envelope estimate; for bankroll tails it's already too optimistic.",
    ru: "У него нет field variability, per-tournament / per-session ROI-noise, drift/tilt-слоёв и вообще нет модели «сегодня поле жёстче / я играю хуже / расписание смешанное». Для салфеточной оценки этого хватает, но для bankroll tails это уже чересчур оптимистично.",
  },
  "weakness.pd.tag.trap.title": {
    en: "Sometimes the number is close, but it's offsetting errors, not a model fit",
    ru: "Иногда цифра близка, но это компенсация ошибок, а не попадание в модель",
  },
  "weakness.pd.tag.trap.body": {
    en: "A flat paid-PMF usually shrinks deep-run depth and recovery tails, while top-heavy payouts can accidentally re-inflate the resulting sigma. So on a simple freezeout PrimeDope can land \"close\" not because it understood the tournament, but because two skews briefly cancelled.",
    ru: "Плоская paid-PMF обычно сжимает глубину прохода и recovery tails, а top-heavy выплаты иногда случайно раздувают итоговую sigma обратно. Поэтому на простом фризауте PrimeDope может оказаться «рядом» не потому, что понял турнир, а потому что два перекоса временно совпали.",
  },
  "weakness.pd.section.math": {
    en: "Boring math",
    ru: "Занудная математика",
  },
  "weakness.pd.tag.converge.title": {
    en: "When our model actually converges to PrimeDope",
    ru: "Когда наша модель действительно приближается к PrimeDope",
  },
  "weakness.pd.tag.converge.intro": {
    en: "Compare-mode here doesn't just \"draw a similar picture\" — it can fit PrimeDope's three layers separately:",
    ru: "Compare-mode у нас не «рисует похожую картинку», а умеет по отдельности подогнать три слоя PrimeDope:",
  },
  "weakness.pd.tag.converge.bullet.finish": {
    en: "their paid-vs-non-paid shell instead of our finish PMF",
    ru: "их paid-vs-nonpaid shell вместо нашей PMF финишей",
  },
  "weakness.pd.tag.converge.bullet.payouts": {
    en: "their payout structure",
    ru: "их структура выплат",
  },
  "weakness.pd.tag.converge.bullet.rake": {
    en: "their rake-to-SD quirk without changing the UI's ROI basis",
    ru: "их rake-to-SD quirk без смены ROI-базы UI",
  },
  "weakness.pd.tag.converge.body": {
    en: "So on one simple freezeout spot the two models really can converge. Example: an ordinary MTT with no bounty, an even field, and a standard payout curve. Once finish-shell, payouts and the rake convention are pinned to PD's regime, EV / probability of profit / and the central trajectory band usually sit pretty close.",
    ru: "Поэтому на одном простом freezeout-споте модели реально могут сблизиться. Пример: один обычный MTT без bounty, с ровным полем и стандартными выплатами. Если привести finish-shell, payouts и rake-конвенцию к режиму PD, то EV, шанс выйти в плюс и центральная часть траекторий обычно уже стоят довольно близко.",
  },
  "weakness.pd.tag.converge.reading": {
    en: "What this mode usefully shows: not just where we diverge from PD, but how fast that divergence disappears as you peel modern MTT layers off and end up with a \"napkin freezeout.\"",
    ru: "Полезное чтение этого режима такое: он показывает не только где мы расходимся с PD, но и как быстро разница исчезает, если шаг за шагом убрать современные MTT-слои и оставить «салфеточный freezeout».",
  },
  "weakness.pd.tag.precision.title": {
    en: "How accurately we reproduce PrimeDope itself",
    ru: "Насколько точно мы воспроизводим сам сайт PrimeDope",
  },
  "weakness.pd.tag.precision.intro": {
    en: "Compare-mode here doesn't reproduce an abstract \"PrimeDope-style\" — it reproduces the layers PD actually ships on the live site: binary paid-shell, their live payout curves, and their rake-to-SD math. The UI's ROI stays on our full buy-in+rake basis so the comparison shows the model difference, not a different edge.",
    ru: "В compare-mode мы воспроизводим не абстрактный «PrimeDope-стиль», а именно те слои, которые у них реально живут на сайте: binary paid-shell, их live payout-curves и их rake-to-SD механику. ROI в UI остаётся на нашей полной базе buy-in+rake, чтобы сравнение показывало модельную разницу, а не другой edge.",
  },
  "weakness.pd.tag.precision.bullet.shell": {
    en: "Our finish-shell mirrors their two-zone paid / non-paid logic against the verified legacy source.",
    ru: "Finish-shell у нас повторяет их двухзонную логику paid / non-paid по проверенному legacy-source.",
  },
  "weakness.pd.tag.precision.bullet.curves": {
    en: "Payouts come from live curves scraped from their payout_info endpoint, not a \"similar\" home-baked table.",
    ru: "Выплаты берутся из live curves, снятых с их payout_info endpoint, а не из «похожей» домашней таблицы.",
  },
  "weakness.pd.tag.precision.bullet.byteForByte": {
    en: "For 100 players / 15 paid our mtt-primedope payout curve matches their current live curve byte-for-byte.",
    ru: "Для 100 игроков и 15 paid наша mtt-primedope кривая выплат совпадает с их текущей live-кривой byte-for-byte.",
  },
  "weakness.pd.tag.precision.bullet.sigma": {
    en: "On the 100p / $50 / 10 % ROI / 1000-tournament reference PrimeDope's own site shows σ₁₀₀₀ ≈ $5,607 (math) / ≈ $5,789 (sim). Our PD-mode pane on the same row lands at ≈ $5.85–5.9k with 10k samples — within ~2 %. The gap is Monte-Carlo noise plus our full-cost ROI basis (EV $5,550 vs their rake-ignored $5,000); with PD's EV basis the pane gives ≈ $5,620.",
    ru: "На референсе 100p / $50 / 10% ROI / 1000 турниров сайт PrimeDope показывает σ₁₀₀₀ ≈ $5607 (math) / ≈ $5789 (sim). Наша панель в PD-режиме на той же строке даёт ≈ $5,85–5,9k при 10k сэмплов — расхождение в пределах ~2%. Разница — MC-шум плюс наша база ROI от полной стоимости (EV $5550 против их $5000 без рейка); с их базой EV панель даёт ≈ $5620.",
  },
  "weakness.pd.tag.precision.body": {
    en: "So for a simple freezeout spot our PD mode is pretty close to what the user would see on PrimeDope. But that accuracy honestly stops where the site itself stops being a model of the problem: PKO, Mystery, Battle Royale, and schedule-level uncertainty all need separate layers PD doesn't have.",
    ru: "То есть для простого freezeout-спота наш PD-режим довольно близок к тому, что пользователь увидит на PrimeDope. Но эта точность честно заканчивается там, где сам сайт перестаёт быть моделью задачи: PKO, Mystery, Battle Royale и schedule-level uncertainty уже требуют отдельных слоёв, которых у PD нет.",
  },
  "weakness.pd.tag.boundary.title": {
    en: "Where the similarity ends and why",
    ru: "Где сходство заканчивается и почему",
  },
  "weakness.pd.tag.boundary.intro": {
    en: "As soon as a separate variance channel shows up in the problem, the resemblance to PrimeDope stops being \"a question of coefficients.\" It becomes a difference in the model itself.",
    ru: "Как только в задаче появляется отдельный variance-channel, сходство с PrimeDope перестаёт быть «вопросом коэффициентов». Это уже разница в самой модели.",
  },
  "weakness.pd.tag.boundary.bullet.freeze": {
    en: "On a plain freezeout the difference usually shows up in the tails: PrimeDope can be close on the mean but still under-call drawdown depth and recovery time.",
    ru: "На простом freezeout различие чаще всего уходит в tails: PrimeDope может быть близок по среднему, но всё ещё недооценивать глубину просадок и время восстановления.",
  },
  "weakness.pd.tag.boundary.bullet.pko": {
    en: "In PKO the difference isn't only in the finish-PMF: we have a separate bounty channel that PrimeDope doesn't.",
    ru: "В PKO различие уже не только в finish-PMF: у нас есть отдельный bounty-channel, которого у PrimeDope нет.",
  },
  "weakness.pd.tag.boundary.bullet.mystery": {
    en: "In Mystery and Battle Royale we add envelope / jackpot tails that can't be honestly squeezed into one paid-shell.",
    ru: "В Mystery и Battle Royale добавляются envelope / jackpot tails, которые нельзя честно свернуть в один paid-shell.",
  },
  "weakness.pd.tag.boundary.bullet.schedule": {
    en: "In schedule / mixed-grind mode we still layer field variability and ROI noise on top of all that, and PrimeDope has no such layer at all.",
    ru: "В schedule / mixed-grind режиме у нас ещё поверх этого живут field variability и ROI-noise, а у PrimeDope такого слоя вообще нет.",
  },
  "weakness.pd.tag.boundary.body": {
    en: "Boundary example: take the same baseline freezeout — top-line numbers can sit close. Add PKO bounty EV or a Mystery tail, and the difference no longer comes from fine PMF tuning, it comes from PrimeDope simply not carrying those channels inside the model.",
    ru: "Пример границы: если взять тот же базовый freezeout, модели могут быть близки по top-line. Но стоит добавить PKO bounty EV или Mystery-хвост, и разница уже идёт не из тонкой подстройки PMF, а из того, что PrimeDope просто не держит эти каналы внутри модели.",
  },
  "weakness.pd.summary": {
    en: "Short version: PrimeDope is useful as a baseline where the tournament is already almost reduced to a single simple freezeout-shell. The more format-specific EV and uncertainty layers there are in the problem, the faster our model stops just \"differing\" and starts describing a different class of risk.",
    ru: "Коротко: PrimeDope полезен как baseline там, где турнир уже почти сведён к одному простому freezeout-shell. Чем больше в задаче format-specific EV и uncertainty layers, тем быстрее наша модель перестаёт «просто отличаться» и начинает описывать другой класс риска.",
  },

  "settingsDump.title": {
    en: "Snapshot · settings",
    ru: "Снимок · настройки",
  },

  "finishModel.power-law": { en: "Power-law", ru: "Степенной" },
  "finishModel.linear-skill": { en: "Linear skill", ru: "Линейный скилл" },
  "finishModel.stretched-exp": { en: "Stretched-exp", ru: "Растянутая экспонента" },
  "finishModel.plackett-luce": { en: "Plackett-Luce", ru: "Плакетт–Льюс" },
  "finishModel.uniform": { en: "Uniform", ru: "Равномерно" },
  "finishModel.empirical": { en: "Empirical (CSV)", ru: "Эмпирический (CSV)" },
  "finishModel.freeze-realdata-step": { en: "Freeze / real-data — step", ru: "Фриз / real-data — ступень" },
  "finishModel.freeze-realdata-linear": { en: "Freeze / real-data — linear", ru: "Фриз / real-data — линейно" },
  "finishModel.freeze-realdata-tilt": { en: "Freeze / real-data — tilt (α)", ru: "Фриз / real-data — наклон (α)" },
  "finishModel.pko-realdata-step": { en: "PKO / real-data — step", ru: "PKO / real-data — ступень" },
  "finishModel.pko-realdata-linear": { en: "PKO / real-data — linear", ru: "PKO / real-data — линейно" },
  "finishModel.pko-realdata-tilt": { en: "PKO / real-data — tilt (α)", ru: "PKO / real-data — наклон (α)" },
  "finishModel.mystery-realdata-step": { en: "Mystery / PKO + freeze splice — step", ru: "Mystery / склейка PKO + фриз — ступень" },
  "finishModel.mystery-realdata-linear": { en: "Mystery / PKO + freeze splice — linear", ru: "Mystery / склейка PKO + фриз — линейно" },
  "finishModel.mystery-realdata-tilt": { en: "Mystery / PKO + freeze splice — tilt (α)", ru: "Mystery / склейка PKO + фриз — наклон (α)" },
  "finishModel.powerlaw-realdata-influenced": { en: "Power-law — α from ROI, row ITM", ru: "Степенной — α под ROI, ITM строки" },

  // Error boundaries (app/error.tsx, app/global-error.tsx)
  "errorPage.title": { en: "Something went wrong", ru: "Что-то пошло не так" },
  "errorPage.body": {
    en: "The simulator hit an unexpected error. Reload the page — the schedule and settings saved in this browser are kept.",
    ru: "Симулятор столкнулся с непредвиденной ошибкой. Перезагрузите страницу — расписание и настройки, сохранённые в этом браузере, останутся.",
  },
  "errorPage.reload": { en: "Reload page", ru: "Перезагрузить страницу" },
  "errorPage.digest": { en: "Error id: {n}", ru: "Код ошибки: {n}" },
} as const satisfies Record<string, Entry>;

export type DictKey = keyof typeof DICT;
