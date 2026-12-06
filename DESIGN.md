---
version: alpha
name: WLSA Clubs
description: A student club-fair poster opens a practical bilingual index for WLSA students.
colors:
  paper: "#ffffff"
  ink: "#17243a"
  navy: "#092754"
  cobalt: "#174798"
  paleBlue: "#eef4fc"
  pendingInk: "#694116"
typography:
  display:
    fontFamily: Barlow Condensed
    fontWeight: 800
  body:
    fontFamily: Source Sans 3
    fontSize: 16px
    lineHeight: 1.5
rounded:
  corners: 0px
spacing:
  compact: 8px
  section: 16px
  open: 32px
components:
  selected-filter:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.corners}"
---

## Overview

The opening takes its shape from the chosen club-fair poster. Two flat blue fields meet at a diagonal. The club count comes from the roster, and club profiles reuse the same diagonal behind the club name. The rest of the site is a club index for students deciding what to try and which day works.

## Colors and typography

White is the reading surface. Navy carries the poster and headings. Cobalt identifies the other side of the poster and selected controls. Pale blue marks hover and recovery states. A warm ink and pale amber pairing marks a listing awaiting confirmation, with a text label beside it.

Barlow Condensed carries titles and counts. Source Sans 3 carries instructions, names in the directory, and controls. Chinese headings use the system's Chinese glyphs while retaining the same hierarchy.

## Layout and components

The mobile poster sits above search and weekdays. The directory follows with one subject strip and compact, ruled club rows. Category counts and weekday labels have stable positions to make them easy to scan. The profile timetable highlights the listed day. A school entry, an activity suggestion, and joining instructions each use their own existing content and labels.

Surfaces sit flat. The desktop profile casts a shadow over the directory to indicate that it is open on top. The phone profile fills the viewport. Both the directory and the profile offer the language switch in their top bar.
