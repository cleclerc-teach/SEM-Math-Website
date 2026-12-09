/* ============================================================
   TEACHER SETTINGS: the only file you need to edit.
   Change the values between the quotes, save, and re-upload.
   ============================================================ */
window.SITE_SETTINGS = {

  // The name at the top of the home page.
  siteName: 'Ms. Leclerc\'s Math Review',
  // A short line under it.
  tagline: 'Practice the skills, then show what you know on the ACP.',

  // How students see your name ("Show this record to Ms. Leclerc").
  teacher: 'Ms. Leclerc',

  // The choices in the "Class period" drop-down on the Geometry mixed review.
  periods: ['1st period', '3rd period', '5th period', '6th period', 'Other', "Ms. Vergou's Student"],

  // Optional: your Google Apps Script web app address, so every mixed review
  // is logged to your Google Sheet. See logging-apps-script.gs for the steps.
  // Leave it as '' and the site still works: students show you their score screen instead.
  logUrl: 'https://script.google.com/macros/s/AKfycbzdmx6GT-3ckFWXZbxzf2wsXXt2v1dEccpTtsS4tkx7NSGmfgZZicWom0b-uBHi37_Lsg/exec',

  // The course cards on the home page. To add a course later, add its folder
  // (like algebra2/) and set ready: true. Cards with ready: false show "Coming soon".
  courses: [
    { name: 'Geometry', folder: 'geometry/index.html', test: 'Semester 1 ACP', blurb: 'Lessons and practice for all 13 TEKS, plus a mixed review weighted like the ACP.', ready: true },
    // Algebra 2 has its own class choices (periods) and a preselected default.
    { name: 'Algebra 2', folder: 'algebra2/index.html', test: 'Semester 1 ACP', blurb: 'Lessons and practice for all 14 TEKS, plus a mixed review weighted like the ACP.', ready: true,
      classLabel: 'Class', periods: ["Ms. Leclerc's Student", 'Other'], defaultPeriod: "Ms. Leclerc's Student" }
  ],

  // The Skill Practice section (not ACP review). Each activity is a page in the practice/ folder.
  // To add one, put its page in practice/ and add a line here. Activities are grouped by course.
  skillPractice: [
    { course: 'Geometry', topic: 'Congruent triangles', name: 'Triangle Congruence Shortcuts', file: 'triangle-congruence.html',
      blurb: 'Name the shortcut (SSS, SAS, ASA, AAS, HL), find the hidden congruent parts, then put both together.' }
  ]

};
