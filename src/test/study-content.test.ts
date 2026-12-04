import { describe, expect, it } from "vitest";

import { createStudyPack, FOCUS_MODES, VOLCANO_STARTER_NOTES } from "@/lib/study-content";

describe("StudyBuddy study content", () => {
  it("offers a 15-minute focus and 3-minute break mode", () => {
    const mode = FOCUS_MODES.find((item) => item.id === "quick");

    expect(mode?.focusSeconds).toBe(15 * 60);
    expect(mode?.breakSeconds).toBe(3 * 60);
  });

  it("offers a 25-minute focus and 5-minute break mode", () => {
    const mode = FOCUS_MODES.find((item) => item.id === "classic");

    expect(mode?.focusSeconds).toBe(25 * 60);
    expect(mode?.breakSeconds).toBe(5 * 60);
  });

  it("makes the selected lesson size shorter or longer", () => {
    const shortLesson = createStudyPack(VOLCANO_STARTER_NOTES, "short");
    const mediumLesson = createStudyPack(VOLCANO_STARTER_NOTES, "medium");
    const longLesson = createStudyPack(VOLCANO_STARTER_NOTES, "long");

    expect(shortLesson.parts).toHaveLength(2);
    expect(mediumLesson.parts).toHaveLength(4);
    expect(longLesson.parts).toHaveLength(6);
  });
});