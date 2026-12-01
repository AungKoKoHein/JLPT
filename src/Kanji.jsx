import KanjiWriting from "./KanjiWriting.jsx";
import { displayKanji, hideReadings } from "./studyText.js";
import { kanjiExamples, kanjiExampleText, kanjiCardReadings } from "./kanjiContent.js";
import { hasVisibleChapterContent } from "./chapterVisibility.js";
import useShuffledCards from "./useShuffledCards.js";
import { sortChapters, groupChapters } from "./chapterGroups.js";
import React, { useEffect, useRef, useState } from "react";
import Exercises from "./Exercises.jsx";
import SidebarToggle from "./SidebarToggle.jsx";
import SearchFeedback from "./SearchFeedback.jsx";
import SubchapterNav, { subchapterTargetId } from "./SubchapterNav.jsx";
import { exercisesForView } from "./exerciseContent.js";
import { getN2KanjiLessons } from "./n2KanjiLessons.js";
import { N2LessonExamples } from "./N2KanjiLessonContent.jsx";
export const getKanjiChapterOptions = (chapters) => chapters.map(({ id, number, title, sections }) => ({
  id,
  number,
  title,
  studyTab: "Kanji",
  subchapters: id === "kanji-1"
    ? [{
        id: "kanji-1-subchapter-1l1",
        number: "1l1",
        title: "1l1",
        studyTab: "Kanji",
        parentChapterId: id,
      }]
    : (sections ?? []).map((section) => ({
    id: `${id}-section-${section.page}`,
    number: section.page,
    title: section.title,
    studyTab: "Kanji",
    parentChapterId: id,
    })),
}));

export function resolveKanjiCards(content) {
  return [...(content.baselineKanjiChapters ?? []).flatMap((chapter) => chapter.cards.map((card, index) => ({ ...card, _id: `${chapter.id}:kanji:${index}`, chapterId: chapter.id, studyTab: "Kanji" }))), ...(content.kanjiCards || [])]
    .map((card) => ({ ...card, ...content.kanjiOverrides[card._id], studyTab: "Kanji" }))
    .filter((card) => !content.deletedKanjiCards.includes(card._id))
    .map((card) => ({ ...card, examples: kanjiExamples(card) }));
}

const normalizeSearchText = (value = "") =>
  String(value)
    .normalize("NFKC")
    .replace(/[\u30A1-\u30F6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[\uFF66-\uFF9D]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xF6))
    .replace(/[\u3000\s\n\r\t]+/g, " ")
    .replace(/[（）()\[\]{}「」『』、。！？・!?.、]/g, " ")
    .trim()
    .toLocaleLowerCase();
const matchesSearch = (value, query) => {
  const q = normalizeSearchText(query);
  if (!q) return true;
  return normalizeSearchText(value).includes(q);
};
const displayText = (text, showReadings, showKanji = true) =>
  displayKanji(showReadings ? text : hideReadings(text), showKanji);

function KanjiBookEntry({ card, showReadings, showKanji, showKanjiReadings, showMyanmar, showKakikata, layoutPrototype }) {
  const readings = kanjiCardReadings(card);
  return <div className={`kanji-study-card${layoutPrototype ? " kanji-layout-prototype" : ""}`}>
    <p className="kanji-study-heading"><strong lang="ja">{displayText(card.kanji, showReadings, showKanji)}</strong>{showMyanmar && <span lang="my"> - {card.meaning}</span>}</p>
    {showKanjiReadings && <div lang="ja" className="kanji-study-readings">
      <p>(on) - {readings.map((reading) => reading.on).filter(Boolean).join("・") || "—"}</p>
      <p>(kun) - {readings.map((reading) => reading.kun).filter(Boolean).join("・") || "—"}</p>
    </div>}
    <ol className="kanji-examples">
      {kanjiExamples(card).filter((example) => example.japanese || example.myanmar).map((example, index) => <li key={index}>
        <p lang="ja">{displayText(kanjiExampleText(card, example), showReadings, showKanji)}</p>
        {showMyanmar && example.myanmar && <p lang="my">{example.myanmar}</p>}
      </li>)}
    </ol>
    {showKanji && showKakikata && <KanjiWriting word={card.kanji} />}
  </div>;
}

function KanjiFlashcard({ card, showReadings, showKanji, showKanjiReadings, showMyanmar }) {
  const [flipped, setFlipped] = useState(false);
  const readings = kanjiCardReadings(card);
  return (
    <button
      type="button"
      className={`flashcard kanji-card ${flipped ? "flipped" : ""}`}
      onClick={() => setFlipped((value) => !value)}
      aria-label={`${card.kanji}: ${flipped ? "show kanji and readings" : "show examples"}`}
      aria-pressed={flipped}
    >
      <span className="flash-inner">
        <span className="face front" aria-hidden={flipped}>
          <strong lang="ja" className="kanji-character">{displayText(card.kanji, showReadings, showKanji)}</strong>
          {showMyanmar && <span className="meaning" lang="my">{card.meaning}</span>}
          {card.strokes && <span className="hint">{card.strokes} strokes</span>}
          {showKanjiReadings && readings.map((reading, index) => (
            <span className="kanji-reading-summary" key={index}>
              <span className="label" data-japanese>(on)</span>
              <span className="example" lang="ja">{reading.on || "—"}</span>
              <span className="label" data-japanese>(kun)</span>
              <span className="example" lang="ja">{reading.kun || "—"}</span>
            </span>
          ))}
        </span>
        <span className="face back" aria-hidden={!flipped}>
          {kanjiExamples(card).map((example, index) => (
            <span className="kanji-word" key={index}>
              {example.japanese && <span className="example" lang="ja">{displayText(kanjiExampleText(card, example), showReadings, showKanji)}</span>}
              {showMyanmar && example.myanmar && <span className="kanji-word-explanation" lang="my">{example.myanmar}</span>}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}

export default function Kanji({
  layoutRef,
  showSidebar = true,
  onToggleSidebar,
  isActive,
  mode = "book",
  allExercises,
  showMyanmar,
  showJapanese = true,
  showReadings,
  showKanji,
  showKanjiReadings,
  showKakikata = true,
  manageMode,
  canEdit,
  isEditor,
  content,
  openEditor,
  deleteRecord,
  deleteSubchapter,
  onChapterChange,
  setManageMode,
}) {
  const chapters = content.baselineKanjiChapters ?? [];
  const kanjiChapterOptions = getKanjiChapterOptions(chapters);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [chapterQuery, setChapterQuery] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("kanji");
  const [active, setActive] = useState("kanji-1");
  const [exerciseScope, setExerciseScope] = useState("");
  const exerciseViewRef = useRef(null);
  useEffect(() => {
    if (isActive) {
      setTab("kanji");
      setQuery("");
      setExerciseScope("");
    }
  }, [isActive]);
  const resolvedCards = resolveKanjiCards(content);
  const allChapters = sortChapters([
    ...chapters.map((chapter) => ({
      ...chapter,
      ...(content.chapterOverrides ?? {})[chapter.id],
    })),
    ...(content.chapters ?? [])
      .filter((chapter) => chapter.studyTab === "Kanji")
      .map((chapter) => chapter.id?.startsWith("n3-kanji-master-chapter-")
        ? { ...chapter, groupTitle: "" }
        : chapter),
  ].filter((chapter) => !(content.deletedChapters || []).includes(chapter.id))
    .filter((chapter) => hasVisibleChapterContent({ ...chapter, studyTab: "Kanji" }, resolvedCards, allExercises, content.subchapters)));
  const filteredChapters = allChapters.filter((chapter) =>
    matchesSearch(`${chapter.number} ${chapter.title}`, chapterQuery),
  );
  const selected =
    filteredChapters.find((chapter) => chapter.id === active) ??
    filteredChapters[0];
  const n2Lessons = getN2KanjiLessons(selected);
  const baseCards = [];
  const customCards = resolvedCards.filter((card) => card.chapterId === selected?.id && !card.subchapterId);
  const customSubchapters = (content.subchapters ?? []).filter(
    (subchapter) => subchapter.parentChapterId === selected?.id && subchapter.studyTab === "Kanji" && !content.deletedSubchapters.includes(subchapter.id),
  );
  const customCardsForSubchapter = (subchapterId) => resolvedCards.filter((card) => card.chapterId === subchapterId || card.subchapterId === subchapterId);
  const exerciseSubchapters = [
    ...(kanjiChapterOptions.find((chapter) => chapter.id === selected?.id)?.subchapters ?? []),
    ...customSubchapters,
  ].filter((section) => !content.deletedSubchapters.includes(section.id)).map((section) => ({ ...section, ...content.chapterOverrides[section.id] }));
  const exerciseAssignment = exerciseSubchapters.find((section) => section.id === exerciseScope);
  const exercises = exercisesForView(allExercises, "Kanji", selected?.id, exerciseAssignment?.id);
  const cards = [...baseCards, ...customCards, ...customSubchapters.flatMap((section) => customCardsForSubchapter(section.id))]
    .filter((card) => !(content.deletedKanjiCards ?? []).includes(card._id))
    .filter((card) =>
      [
        card.kanji,
        ...(card.readings ?? []).flatMap(({ kanji, on, kun }) => [kanji, on, kun]),
        card.meaning,
        card.sentence,
        ...kanjiExamples(card).flatMap((example) => [example.japanese, example.myanmar]),
        card.lesson,
        ...(card.words ?? []).flatMap((word) => [
          word.term,
          word.sentence,
          word.explanation,
        ]),
      ]
        .some((value) => matchesSearch(value, query)),
    );
  const chapterCards = cards.filter((card) => customCards.some((item) => item._id === card._id));
  const shuffledCards = useShuffledCards(cards, shuffleMode);
  const renderSubchapterActions = (id) => {
    const subchapter = exerciseSubchapters.find((section) => section.id === id);
    if (!manageMode || !isEditor || !subchapter) return null;
    return (
      <div className="item-actions">
        <button type="button" onClick={() => openEditor("subchapter", "edit", { ...subchapter, chapterId: selected.id })}>Edit</button>
        <button type="button" onClick={() => deleteSubchapter(subchapter)}>Delete</button>
      </div>
    );
  };
  const CardView = mode === "book" ? KanjiBookEntry : KanjiFlashcard;
  const renderCard = (card) => (
      <div className={`managed-item kanji-study-item ${showKakikata ? "card-layout-wide layout-prototype " : ""}${query.trim() ? "search-hit" : ""}`} key={card._id ?? card.id ?? card.kanji}>
        <CardView card={card} showReadings={showReadings} showKanji={showKanji} showKanjiReadings={showKanjiReadings} showMyanmar={showMyanmar} showKakikata={showKakikata} layoutPrototype={showKakikata} />
        {mode !== "book" && showKanji && showKakikata && <div className="kanji-card-top-tools"><KanjiWriting word={card.kanji} /></div>}
        {manageMode && isEditor && (
          <div className="item-actions">
            <button type="button" onClick={() => openEditor("kanji", "edit", card)}>Edit</button>
            <button type="button" onClick={() => deleteRecord("kanji", card)}>Delete</button>
          </div>
        )}
      </div>
    );
  return (
    <>
      <section className="search-grid">
        <label htmlFor="kanji-chapter-search">
          Search Chapters
          <input
            id="kanji-chapter-search"
            className={chapterQuery.trim() ? (filteredChapters.length ? "search-box has-results" : "search-box no-results") : "search-box"}
            value={chapterQuery}
            onChange={(event) => setChapterQuery(event.target.value)}
            placeholder="例：生活、せいかつ"
          />
          <SearchFeedback query={chapterQuery} count={filteredChapters.length} noun="chapter" />
        </label>
        <label htmlFor="kanji-search">
          Search Kanji
          <input
            id="kanji-search"
            className={query.trim() ? (cards.length ? "search-box has-results" : "search-box no-results") : "search-box"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例：起きる、おきる、起きるの説明"
          />
          <SearchFeedback query={query} count={cards.length} />
        </label>
      </section>
      <div className="layout" ref={layoutRef}>
        <aside>
          <div className="sidebar-heading">
            <p className="count">Total {filteredChapters.length} chapters</p>
            <SidebarToggle expanded={showSidebar} onToggle={onToggleSidebar} controls="kanji-chapter-list" />
          </div>
          <div className="chapter-group" id="kanji-chapter-list">{groupChapters(allChapters.map((chapter) => ({ ...chapter, studyTab: "Kanji" })), (content.groups || []).filter((group) => group.studyTab === "Kanji")).map((group) => <div className="chapter-group-block" key={group.id}>
          <p className="chapter-group-label"><span className="chapter-group-title">{displayText(group.label, showReadings, showKanji)}</span><span className="chapter-group-range">{group.range}</span></p>
          <div className="chapter-group-cards">
          {group.chapters.filter((chapter) => filteredChapters.some((item) => item.id === chapter.id)).map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              className={selected?.id === chapter.id ? "active" : ""}
              title={displayText(chapter.title, showReadings, showKanji)}
              aria-label={`Chapter ${chapter.number}: ${displayText(chapter.title, showReadings, showKanji)}`}
              aria-current={selected?.id === chapter.id ? "true" : undefined}
              onClick={() => {
                setActive(chapter.id);
                setExerciseScope("");
                setQuery("");
                onChapterChange?.();
              }}
            >
              <span className="chapter-compact-number" aria-hidden="true">{chapter.number || filteredChapters.findIndex(item => item.id === chapter.id) + 1}</span>
              <span className="chapter-full-label">Chapter {chapter.number}</span>
              <strong>
                {displayText(chapter.title.split(" / ").filter((part) => !/\p{Script=Myanmar}/u.test(part)).join(" / "), showReadings, showKanji)}
              </strong>
            </button>
          ))}
          </div></div>)}</div>
        </aside>
        <article className="kanji-study">
          {selected ? (
            <>
              <p className="eyebrow">Chapter {selected.number} · Kanji</p>
              <h2>{displayText([selected.title, showMyanmar ? selected.titleMyanmar : ""].filter(Boolean).join(" / ").split(" / ").filter((part) => showMyanmar || !/\p{Script=Myanmar}/u.test(part)).join(" / "), showReadings, showKanji)}</h2>
              <div className="tools">
                <button
                  type="button"
                  className={tab === "kanji" ? "selected" : ""}
                  aria-pressed={tab === "kanji"}
                  onClick={() => setTab("kanji")}
                >
                  Words
                </button>
                <button
                  type="button"
                  className={tab === "exercises" ? "selected" : ""}
                  aria-pressed={tab === "exercises"}
                  onClick={() => {
                    setTab("exercises");
                    setExerciseScope("");
                    setQuery("");
                  }}
                >
                  Exercises
                </button>
                <button
                  type="button"
                  className={shuffleMode ? "selected manage-toggle" : "manage-toggle"}
                  aria-pressed={shuffleMode}
                  onClick={() => setShuffleMode((value) => !value)}
                >
                  Shuffle: {shuffleMode ? "ON" : "OFF"}
                </button>
                {isEditor && (<button
                  type="button"
                  className={manageMode ? "selected" : ""}
                  aria-pressed={manageMode}
                  disabled={!canEdit}
                  onClick={() => setManageMode((value) => !value)}
                >
                  Manage: {manageMode ? "ON" : "OFF"}
                </button>)}
                {manageMode && isEditor && (
                  <>
                    <button type="button" onClick={() => openEditor("chapter", "edit", { ...selected, studyTab: "Kanji" })}>
                      Edit Chapter
                    </button>
                    <button type="button" onClick={() => openEditor("subchapter", "add", { studyTab: "Kanji", chapterId: selected.id })}>
                      + Sub Chapter
                    </button>
                    <button type="button" onClick={() => openEditor("exercise", "add", { studyTab: "Kanji", chapterId: selected.id })}>
                      + Exercise
                    </button>
                  </>
                )}
              </div>
              {query.trim() || tab === "kanji" ? (
                <>
                  <p className="note">Total {cards.length} kanji cards</p>
                  {shuffleMode ? <section className="cards">{shuffledCards.map(renderCard)}</section> : <>
                  <SubchapterNav sections={[
                    ...(selected.id === "kanji-1" && !content.deletedSubchapters.includes("kanji-1-subchapter-1l1")
                      ? [{ id: "kanji-1-subchapter-1l1", title: "1l1" }]
                      : selected.groupCardsByLesson
                        ? selected.sections.filter((section) => !section.review && cards.some((card) => card.page === section.page)).map((section) => ({ id: `${selected.id}-section-${section.page}`, title: section.title }))
                        : []),
                    ...customSubchapters,
                  ]} />
                  {selected.id === "kanji-1" && !content.deletedSubchapters.includes("kanji-1-subchapter-1l1") ? (
                    <section className="vocab-section kanji-subchapter-section">
                      <div className="vocab-section-heading">
                        <div>
                          <h3 lang="ja" id={subchapterTargetId("kanji-1-subchapter-1l1")} tabIndex={-1}>1l1</h3>
                        </div>
                        {renderSubchapterActions("kanji-1-subchapter-1l1")}
                      </div>
                      <p className="note">{cards.length} kanji cards</p>
                      <section className="cards">
                        {chapterCards.map(renderCard)}
                      </section>
                    </section>
                  ) : selected.groupCardsByLesson ? (
                    selected.sections
                      .filter((section) => !section.review && !content.deletedSubchapters.includes(`${selected.id}-section-${section.page}`))
                      .map((section) => {
                        const lessonCards = chapterCards.filter(
                          (card) => card.page === section.page,
                        );
                        if (!lessonCards.length) return null;
                        return (
                          <section
                            key={section.page}
                            className="kanji-lesson-group"
                          >
                            <div className="vocab-section-heading">
                              <div>
                            <h3 lang="ja" id={subchapterTargetId(`${selected.id}-section-${section.page}`)} tabIndex={-1}>
                              {displayText(section.title, showReadings, showKanji)}
                            </h3>
                              </div>
                              {renderSubchapterActions(`${selected.id}-section-${section.page}`)}
                            </div>
                            <p className="note" lang="ja">
                              {lessonCards.map((card) => card.kanji).join("、")}
                            </p>
                            <div className="cards">
                              {lessonCards.map(renderCard)}
                            </div>
                            <N2LessonExamples
                              lesson={n2Lessons.find(lesson => lesson.page === section.page)}
                              showJapanese={showJapanese} showMyanmar={showMyanmar}
                              showReadings={showReadings} showKanji={showKanji}
                              onExercises={() => {
                                setTab("exercises"); setExerciseScope(`${selected.id}-section-${section.page}`); setQuery("");
                                requestAnimationFrame(() => { exerciseViewRef.current?.focus({ preventScroll: true }); exerciseViewRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); });
                              }}
                            />
                          </section>
                        );
                      })
                  ) : (
                    <section className="cards">
                      {chapterCards.map(renderCard)}
                    </section>
                  )}
                  {selected.groupCardsByLesson && <section className="cards">{chapterCards.filter((card) => content.deletedSubchapters.includes(`${selected.id}-section-${card.page}`)).map(renderCard)}</section>}
                  {customSubchapters.map((subchapter) => {
                    const subchapterCards = cards.filter((card) => card.chapterId === subchapter.id || card.subchapterId === subchapter.id);
                    return (
                      <section className="kanji-lesson-group vocab-section" key={subchapter.id}>
                        <div className="vocab-section-heading">
                          <div>
                            <h3 lang="ja" id={subchapterTargetId(subchapter.id)} tabIndex={-1}>{displayText(subchapter.title, showReadings, showKanji)}</h3>
                          </div>
                          {manageMode && isEditor && (
                            <div className="item-actions">
                              <button type="button" onClick={() => openEditor("subchapter", "edit", { ...subchapter, chapterId: selected.id })}>Edit</button>
                              <button type="button" onClick={() => deleteSubchapter(subchapter)}>Delete</button>
                            </div>
                          )}
                        </div>
                        <p className="note">{subchapterCards.length} kanji cards</p>
                        <section className="cards">{subchapterCards.map(renderCard)}</section>
                      </section>
                    );
                  })}
                  </>}
                  {!cards.length && (
                    <div className="empty search-empty">
                      <p>No searched record found.</p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <label className="exercise-scope">
                    Show Exercises For
                    <select value={exerciseAssignment?.id ?? ""} onChange={(event) => setExerciseScope(event.target.value)}>
                      <option value="">Main Chapter - All Exercises</option>
                      {exerciseSubchapters.map((section) => <option key={section.id} value={section.id}>Sub Chapter {section.number}: {section.title}</option>)}
                    </select>
                  </label>
                  <div ref={exerciseViewRef} tabIndex={-1}>
                  <Exercises
                    key={`${selected.id}:${exerciseAssignment?.id ?? "all"}`}
                    exercises={exercises}
                    showReadings={showReadings} showKanji={showKanji}
                    showMyanmar={showMyanmar}
                    assignmentLabel={exerciseAssignment?.title}
                    onAdd={canEdit ? () => openEditor("exercise", "add", { studyTab: "Kanji", chapterId: selected.id, subchapterId: exerciseAssignment?.id ?? "" }) : undefined}
                    onEdit={manageMode && isEditor ? (item) => openEditor("exercise", "edit", item) : undefined}
                    onDelete={manageMode && isEditor ? (item) => deleteRecord("exercise", item) : undefined}
                  />
                  </div>
                  {!exerciseAssignment && selected.extraWords?.map((word, index) => <p className="note" key={index}>
                    <span lang="ja">{displayText(word.term, showReadings, showKanji)}</span>{" "}
                    {showMyanmar && <span lang="my">{word.explanation}</span>}
                  </p>)}
                </>
              )}
            </>
          ) : (
            <div className="empty search-empty">
              <p>{allChapters.length ? "No searched record found." : "No Kanji chapters yet. The owner can use New to add the first chapter."}</p>
            </div>
          )}
        </article>
      </div>
    </>
  );
}
