# Next release (0.1.5): what the site says, and which change it rests on

DELETE THIS FILE before site-next merges. Merge only when the release is published. At that point, drop any line
whose change didn't ship, and swap each "Screenshot to come" placeholder for a real render.

PR numbers are in the app's repository.

| Site text | Where | Rests on | State 2026-12-19 | If it doesn't ship |
|---|---|---|---|---|
| Google calendar beside your mail; Day, Work week, Week; drag to make, move, stretch; calendar list | Home block, What's new, Help #calendar | #282, #303, #287 | merged | - |
| "and Month views" | What's new | #331 | open | delete "and Month" |
| Microsoft calendars: NOT claimed. Help says "Outlook.com and Microsoft 365 calendars aren't in Sol-Glo yet". | Help #calendar | CalendarConnectors.cs: Google only ("Microsoft joins when Microsoft accounts are in the App") | - | When Microsoft calendars land, add them and Outlook category colors on events (#319) |
| Reminders: card, countdown, Snooze, Dismiss, Join; Windows notification in Do not disturb; follow a time-zone change; only while Sol-Glo is open | Home block, What's new, Help #calendar | #290, #308, #310, #314 | merged | - |
| Outlook tools: Focused/Other, categories in color, flags with due dates, "Overdue", server search | Home block, What's new | #242, #233, #265, #285, #305, #293; search #212 | merged | - |
| Sign in with Yahoo; paste-code fallback; app passwords stay as "Use an app password instead" | Help #yahoo, What's new | #324, plus Yahoo's approval and the release build carrying the Yahoo app ID | open; Yahoo approval pending | Keep launch Help (app password + "Coming soon") and drop the What's new line. Privacy's Yahoo lines change with #324 only with the owner's OK. Check the button label (was "Other email (Yahoo, IMAP, POP3)") against #324 as merged. |
| Two themes: Cobalt Neon (new default) and Aurora | Home block, What's new | #333 | open | Delete the "Two looks" sentence and the What's new line; keep the old "Easy on your eyes" text |
| Show password eye | What's new | #323 | open | delete line |
| Toolbar on one row | What's new | #251 | merged | - |
| Send beside To and Subject | What's new | #327 | open, conflicts | delete half the line |
| Roomier panes, widths kept | What's new | #334 | open | delete line |
| Not claimed: answering invites, editing event details (no screen yet: #281, #283, #274 are merged but nothing calls them); Month view disabled until #331 | - | - | - | Add when a screen ships |

Screenshots wanted (Cobalt Neon, 1440x900, sample data): calendar week view, a reminder card, Focused/Other with
categories and flags, Settings > Appearance showing both themes, and Yahoo sign-in in Add account.

Release date: What's new reads "Released (date to come)". Set it to the publish date, and set the static list's
"Latest" tag.
