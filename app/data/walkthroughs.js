// Walkthrough videos: one official CS 61A YouTube playlist per past exam, keyed by the exam ids in
// exams/catalog.json (EXAMS). A question's playlist is found from its problem's exam (PROBLEMS[pid].exam), never from
// where it appears in a practice set or exam, so every question of an exam opens the same playlist.
//
// Only playlists the project owner has verified belong here. An exam without one simply shows no Walkthrough
// button; never add a placeholder or a playlist for a different exam.
//
// The pages that link here are after-the-fact learning pages only: Exam Results (also when reopened from
// Exam History) and Practice Summary. Nothing links to a playlist during an exam in progress.
window.CS61A_WALKTHROUGHS = (() => {
  const PLAYLISTS = {
    // ── Midterm 2 ──
    fa25:'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdHLeNazq9I_9fq7RNi88_3', // Fall 2025 Midterm 2
    sp25: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdplR_nWuFysBTGb6vS1lPf', // Spring 2025 Midterm 2
    fa24: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdLRCSh96VduetN63u1RzEC', // Fall 2024 Midterm 2
    sp24: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfbmnkOylwvn2E3G6mhAIYj', // Spring 2024 Midterm 2
    fa23: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdFxYu7LlJI8DLhfxpqnSkO', // Fall 2023 Midterm 2
    sp23: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZenSsdPn9cE8-OOM3nGcg5V', // Spring 2023 Midterm 2
    fa22: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcAajfg4WZT-DyuhXMlR_hJ', // Fall 2022 Midterm 2
    fa21: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcwZ1N5xCL2y48ca2U9dbw5', // Fall 2021 Midterm 2
    // ── Final ── (Fall 2020 Final has no walkthrough playlist)
    fa25f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZee1n-ukPBeLEhAfAUYXngC', // Fall 2025 Final
    sp25f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZeyOevOODbw2tKFLlQGQ3NI', // Spring 2025 Final
    fa24f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcwzHlkGBWsNm9ti2c7Q1O3', // Fall 2024 Final
    sp24f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcmxfWmIQpkzFsT03tbUWct', // Spring 2024 Final
    fa23f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZddSeGrdHHiRlHu07nXxgnT', // Fall 2023 Final
    sp23f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcAyMGQiKmKotYDcjgXRnMx', // Spring 2023 Final
    fa22f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcRqzzMB-kDTSH6FLx6uQ84', // Fall 2022 Final
    fa21f: 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdqzIVxJ_gTbtHchjBNaw9N', // Fall 2021 Final

    // ── C88C (data/exams/c88c/): the CS 61A walkthrough of the exam each C88C exam comes from ──
    // Links given by the project owner on 2026-12-05; each playlist's YouTube title was checked against its exam.
    'c88c-fa26m1': 'https://www.youtube.com/playlist?list=PLF846nogz_Qg', // [CS 61A FA26] Midterm 1 Walkthrough
    'c88c-fa25m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfsmQ9OU1u29XPVlEFVEPxU', // [CS 61A FA25] Midterm 1
    'c88c-sp25m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZeHbjBRWlfcuE1j0aBcTe9K', // [CS 61A SP25] Midterm 1
    'c88c-fa24m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdqdZaJ5HPGQfgcDv2uuAXD', // [CS 61A FA24] Midterm 1
    'c88c-sp24m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZedYbv5Ufeg6MFiAJWq1emy', // [CS 61A SP24] Midterm 1
    'c88c-fa23m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfIOSMJkyXDorNAnGsOsEK5', // [CS 61A FA23] Midterm 1
    'c88c-sp23m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZeKzOT5MaEyKpizylO9N5-j', // [CS 61A SP23] Midterm 1
    'c88c-fa22m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcljOPD9iZ_MfYOw8Rj6OGF', // [CS 61A FA22] Midterm 1
    'c88c-fa21m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfyDHKL8BChcCOAk6bx80fQ', // CS61A Fall 2021 Midterm 1
    'c88c-fa20m1': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfootmDorSVuITpvz84d4NH', // CS 61A Fall 2020: Midterm 1
    'c88c-fa26m2': 'https://www.youtube.com/playlist?list=PLWlhOf0sYFuQ', // [CS 61A FA26] Midterm 3 Walkthrough
    'c88c-fa25m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdHLeNazq9I_9fq7RNi88_3', // [CS 61A FA25] Midterm 2
    'c88c-sp25m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdplR_nWuFysBTGb6vS1lPf', // [CS 61A SP25] Midterm 2
    'c88c-fa24m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdLRCSh96VduetN63u1RzEC', // [CS 61A FA24] Midterm 2
    'c88c-sp24m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfbmnkOylwvn2E3G6mhAIYj', // [CS 61A SP24] Midterm 2
    'c88c-fa23m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdFxYu7LlJI8DLhfxpqnSkO', // [CS 61A FA23] Midterm 2
    'c88c-sp23m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZenSsdPn9cE8-OOM3nGcg5V', // [CS 61A SP23] Midterm 2
    'c88c-fa22m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcAajfg4WZT-DyuhXMlR_hJ', // [CS 61A FA22] Midterm 2
    'c88c-fa21m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcwZ1N5xCL2y48ca2U9dbw5', // CS61A Fall 2021 Midterm 2
    'c88c-fa20m2': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZfXnYIh5Uq10IVRMExMX2qJ', // CS 61A Fall 2020: Midterm 2
    // C88C finals: copies of the CS 61A finals. Links given by the project owner on 2026-12-10; each is the same playlist
    // as the CS 61A final above. Fall 2020 Final has no walkthrough playlist.
    'c88c-fa25f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZee1n-ukPBeLEhAfAUYXngC', // Fall 2025 Final
    'c88c-sp25f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZeyOevOODbw2tKFLlQGQ3NI', // Spring 2025 Final
    'c88c-fa24f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcwzHlkGBWsNm9ti2c7Q1O3', // Fall 2024 Final
    'c88c-sp24f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcmxfWmIQpkzFsT03tbUWct', // Spring 2024 Final
    'c88c-fa23f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZddSeGrdHHiRlHu07nXxgnT', // Fall 2023 Final
    'c88c-sp23f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcAyMGQiKmKotYDcjgXRnMx', // Spring 2023 Final
    'c88c-fa22f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZcRqzzMB-kDTSH6FLx6uQ84', // Fall 2022 Final
    'c88c-fa21f': 'https://www.youtube.com/playlist?list=PLx38hZJ5RLZdqzIVxJ_gTbtHchjBNaw9N', // Fall 2021 Final
  };
  const VALID = /^https:\/\/www\.youtube\.com\/playlist\?list=[A-Za-z0-9_-]+$/;
  // The playlist URL for an exam id, or null when there is none (unknown exam, or a malformed entry).
  function getWalkthroughPlaylist(examId) {
    if (typeof examId !== 'string' || !Object.prototype.hasOwnProperty.call(PLAYLISTS, examId)) return null;
    const url = PLAYLISTS[examId];
    return typeof url === 'string' && VALID.test(url) ? url : null;
  }
  return { version: 1, PLAYLISTS, getWalkthroughPlaylist };
})();
