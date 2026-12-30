# Brief: scope

**Status:** answered. 2.4 is postponed.

## First playable version

**2.1 What is the smallest version that would tell you whether the game is fun?**
Suggestion: one opponent, one stage, punch, kick, block and parry, at an adjustable tempo, with no menus.

Answer: two characters: Paycheck and Postal. They should feel different enough to play to make it worth it to choose a particular character. Therefore, the basic game should have a character select screen.

**2.2 What is out of scope for now?**

Answer: combos and special attacks

**2.3 Which phones and browsers will you test on?**

Answer: iPhone 16e and MacOS desktop Chrome

**2.4 Where should the game be hosted?** The code is already public on GitHub.
Suggestion: `later`. The local network is enough for testing. GitHub Pages is a simple choice when others must play it.

Answer: later

**2.5 Anything else?**

Answer: the explicit purpose of v0.1 is to play test the "feel" of the rhythm and timing. The user must be able to change the timing and try again, for example whether the button press or the hit is on the beat (4.29).

**2.6 How do we tune the game after play testing?**

Answer: the game writes structured logs. Claude analyses them together with the user's feedback from play testing, so that we can tune the game.

**2.7 How do the logs reach Claude?** The user plays on the iPhone and on the Mac (2.3).
Suggestion: the game sends each fight to the development server on the Mac. The server saves one file per fight, in a folder that git ignores.

Answer: agree
