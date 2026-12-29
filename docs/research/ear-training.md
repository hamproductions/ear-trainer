# Ear training: research notes

Goal: hear a song and know the melody, the bass and the chords. Short daily phone sessions, English and Japanese.

Strength marks: **[S]** strong evidence (or first-party technical documentation for browser and licence facts), **[M]** some evidence, **[P]** only practice opinion. "unknown" means no source was opened that settles it. "Abstract only" and "secondhand" are stated where they apply.

## What follows for the app

1. Ask melody notes as scale degrees inside an established key (cadence, optionally a drone), and keep isolated intervals as a side drill. [Chenette 2021](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html) **[M]**
2. Train the bass first in chord drills, then the chord, and accept the bass answer separately. [Chenette pilot, N=74](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html) **[P]**
3. Mix items within a session. [Wong et al.](https://api.crossref.org/works/10.1177/0305735620922595), [Brunmair & Richter](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf) **[M]**
4. Make the default session about 100 trials or less, daily. [Molloy et al. 2012](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0036929) **[M]**
5. Give right/wrong feedback immediately after every answer. [Chandrasekaran et al. 2014](https://csd.utexas.edu/sites/default/files/pbr.pdf) **[M]**
6. After a miss, offer replay of the chosen and the correct item back to back, plus the resolution to the tonic. No study found on this comparison. [example app](https://apps.apple.com/au/app/1088761926?see-all=reviews&platform=iphone) **[P]**
7. Aim for roughly 70–85% correct by changing the active item set, and treat the figure as a design target, not a law. [Levitt 1971](http://bdml.stanford.edu/twiki/pub/Haptics/DetectionThreshold/psychoacoustics.pdf), [Wilson et al. press release](https://www.sciencedaily.com/releases/2019/11/191105113457.htm) **[P]**
8. Make singing optional and never insert it between hearing a phrase and answering. [Buonviri 2015](https://eric.ed.gov/?q=Preparatory+Singing+Pattern+Melodic+Dictation&id=EJ1061398) **[M]**
9. Vary key, register, timbre and texture once an item is stable. [Chenette](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html) **[P]**
10. Schedule items by accuracy, response time and trials since last seen (ARTS-like), with Elo-style difficulty; do not use FSRS as the in-session scheduler. [Mettler & Kellman 2014](https://kellmanlab.psych.ucla.edu/files/mettler_kellman_2014.pdf), [Pelánek](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf) **[M]**
11. Measure progress with a fixed, held-out, no-feedback test: confusion matrix, per-item accuracy or d′, and response time. [Mettler & Kellman design](https://kellmanlab.psych.ucla.edu/files/mettler_kellman_2014.pdf) **[P]**
12. Introduce chord progressions as 4536, 6451, IVM7–III7–vi–I7, canon and 1564, then add III7, iv, ♭VI–♭VII and key lifts. [sources in C](#c-harmony-of-j-pop-and-anime-songs) **[P]**
13. Set `navigator.audioSession.type = "playback"` before the first sound, and change it before opening the microphone. [WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), [write-up](https://blog.lans.cloud/ios-silent-switch-web-audio) **[S]**
14. Treat touch as the primary input; MIDI is an extra that iOS Safari lacks. [caniuse](https://caniuse.com/midi) **[S]**
15. Ship CC0 samples by default ([FreePats upright piano](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), [FreePats finger bass](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html)) and add attribution-licensed ones only with a credits screen. **[S]**

## A. How ears are trained

### 1. Degrees in context versus isolated intervals

- [Chenette 2021](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html) reports Karpinski's (2000, p. 52) review: naming isolated intervals shows little connection to naming them in a tonal context. Chenette argues scale degree is closer to what is perceived than a roman-numeral label.
- Gary Potter (1990) observed that dictation students who thought in scale degrees did better than those relying mainly on intervals. Secondhand, via a [2008 Kent State thesis](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1216237008&disposition=inline); N unknown; observational.
- [Nichols & Springer 2025](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12341474/fullTextXML) (N=34): tonal working memory (r=.39) and years of piano lessons (r=.37) predicted dictation; semesters of aural-skills courses had no significant simple correlation (r=.15). The model with all three explained R²=.37. Interval skill was not tested there.
- **Where evidence ends:** no controlled study was found that trains one group by degrees and another by intervals and compares transcription. The preference for functional training is well argued but not proven: unknown.

### 2. Spacing and mixing

| Study | N | Result |
|---|---|---|
| [Wong, Chen & Lim 2021](https://api.crossref.org/works/10.1177/0305735620922595), melodic intervals, novices (abstract only) | unknown | With reference songs and singing as aids, blocked and interleaved were about equal. Without them, interleaving was clearly better. Most learners judged blocking better. Effect size unknown. |
| [Carter & Grahn 2016](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC4989027/fullTextXML), clarinet practice | 10 | Interleaving rated better by some raters (p from .02 to .07), inconsistent raters (r .02–.59). Performance, not listening. |
| [Obasih et al. 2023](https://discovery.ucl.ac.uk/id/eprint/10173499/1/Dick_Auditory%20category%20learning%20is%20robust%20across%20training%20regimes_VoR.pdf), artificial sound categories | nearly 300 over 5 experiments | Blocking slowed early training; end learning and generalisation were the same. Exemplar variability also made essentially no difference. |
| [Brunmair & Richter 2019](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf), meta-analysis | 59 studies | Interleaving g=0.42; larger when categories are similar; blocking won for word materials (g=−0.39). Mostly not auditory. |

- **Spacing:** a [meta-analysis of verbal recall](https://www.evullab.org/pdf/CepedaPashlerVulWixtedRohrer-PB-2006.pdf) (Cepeda et al. 2006, 317 experiments; abstract and introduction read) finds the best gap grows with the retention interval. Whether that holds for interval or chord hearing: unknown.
- **When blocking helps first:** [Obasih et al.](https://discovery.ucl.ac.uk/id/eprint/10173499/1/Dick_Auditory%20category%20learning%20is%20robust%20across%20training%20regimes_VoR.pdf) cite two non-native speech studies favouring blocking. A short blocked introduction for a new chord is practice opinion.
- **Session length:** [Molloy et al. 2012](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0036929) (48 and 30 adults, auditory perceptual task): 100 trials a day (about 8 minutes) learned faster early and, with 800 total trials, ended level with groups given 1600. Very long sessions slowed later learning. The task was not music.

### 3. Feedback

- [Chandrasekaran, Yi & Maddox 2014](https://csd.utexas.edu/sites/default/files/pbr.pdf), Mandarin tone categories, 194 adults over three experiments. Immediate feedback (n=25) beat feedback delayed 1 s (n=30), trial-by-condition p<.0001. "Correct/No" alone beat feedback that also named the correct category (n=41 and 40), p<.0001. Mixed talkers beat blocked talkers (n=30 and 28), p=.021.
- [Amitay et al. 2015](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0126412) (N=99) gave random feedback on identical tones: only the group told it was doing badly 10% of the time with positive signals improved reliably. Feedback can change learning through motivation alone.
- Hearing the wrong answer beside the right one, and contrast pairs for chords: unknown. No study was found.

### 4. Singing back

- [Buonviri 2015](https://eric.ed.gov/?q=Preparatory+Singing+Pattern+Melodic+Dictation&id=EJ1061398) (N=49, abstract only): dictation scores were higher when it started right after the chords than after singing a preparatory solfège pattern. Effect size unknown.
- [Zarate et al. 2010](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0011181) (20 non-musicians): discrimination training did not improve singing accuracy. This tests the reverse direction.
- Whether weeks of sing-back practice improve dictation: unknown.

### 5. Difficulty

- [Wilson et al. 2019](https://www.sciencedaily.com/releases/2019/11/191105113457.htm) (press release read, not the paper): about 85% accuracy was optimal for simulated learners on two-choice tasks, also matched to earlier animal data. The lead author limits the claim to such tasks and suggests it likely carries to perceptual learning. It was not shown for 4- to 12-way human identification.
- [Levitt 1971](http://bdml.stanford.edu/twiki/pub/Haptics/DetectionThreshold/psychoacoustics.pdf) staircases converge on 70.7% (2-down/1-up) and 79.4% (3-down/1-up); the [formula is 0.5^(1/n)](https://metricgate.com/docs/transformed-up-down-staircase-levitt/). Staircases suit one ordered difficulty dimension, not a set of unordered chords.

### 6. Transfer to real music

- Recognising isolated items transferring to real songs: unknown. No direct test was found.
- [Chenette](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html) warns that chord hearing trained on mid-register piano chorale style may not transfer.
- A [2026 scoping review](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1740840/full) reports better interval recognition inside tonal frameworks (Graves & Oxenham 2017, secondhand) and notes that the underlying studies are short and small.
- Effect of timbre variety on chord or degree transfer: unknown.

### 7. Scheduling

| Model | What it is for | Fit for 60–150 confusable items |
|---|---|---|
| [FSRS](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/ABC-of-FSRS) | Per-card memory: retrievability, stability, difficulty | No claim about skills found. Usable at most for between-day review: unknown. |
| SM-2 | Flashcard intervals | Evidence for perceptual skills: unknown. |
| Bayesian knowledge tracing | Mastery estimate per skill | Evidence for listening skills: unknown. |
| [Elo](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf) | Learner skill and item difficulty | Simple and adaptable; update size a/(1+bn), one fit used a=1, b=0.05. No confusion structure by itself. |
| [ARTS](https://kellmanlab.psych.ucla.edu/files/mettler_kellman_2014.pdf) | Category sequencing in perceptual learning | Best fit found. |

ARTS priority: `P = a(N − D)[b(1 − α)·log(RT/r) + αW]`, where N is trials since the category appeared, D an enforced delay (2), α 1 after an error, RT response time. Errors return quickly, fast correct answers later, mastered categories retire. In Experiment 1 (N=54, 12 butterfly genera, visual) adaptive beat random on learning efficiency (correct test items per training trial): d=0.72 overall, about 25% immediately and 29% after a week.

Defensible design: ARTS-style order within a session, mistakes paired with the item they were confused with (the pairing is practice opinion), Elo for item difficulty.

### 8. Honest measurement

- Keep a test set the scheduler never uses: fixed item mix, new keys, timbres and phrases, no feedback. [Mettler & Kellman](https://kellmanlab.psych.ucla.edu/files/mettler_kellman_2014.pdf) used pretest, immediate and one-week posttests with familiar and novel exemplars.
- Store the full confusion matrix and response time.
- Which small-sample correction to use for d′ (0 or 1 proportions) or information transfer: unknown. No source could be opened.

## B. Apps

Sources are store or vendor pages; store pages show only a few reviews. "?" means unknown.

| App | One question | After right / wrong | Next question | Input | Price (USD unless noted) | Praise / complaints |
|---|---|---|---|---|---|---|
| [Functional Ear Trainer](https://apps.apple.com/us/app/functional-ear-trainer/id1088761926) (Benbassat method) | Key set by cadence, then a note; name its degree | A [2019 review](https://apps.apple.com/au/app/1088761926?see-all=reviews&platform=iphone) says the note's relation to the tonic is shown after answering; wrong-answer detail ? | Levels grow from half an octave to many octaves and scales | Touch | Free; Plus $19.99 | 4.9 (3.9K). Function in key, short sessions / no instrument input, few timbres, tests more than teaches |
| [Sonofield](https://apps.apple.com/us/app/sonofield-ear-trainer/id6740409139) | Drone, then note or short melody; also sing a degree | ? | Guided levels; selection rule ? | Touch, mic (voice mode) | Free; [Pro $17.99 once](https://sonofield.com/apps/ear-trainer/pro) | 4.9 (412). Musical, calm / no complaints shown |
| [ToneGym](https://upsound.org/en/software/tonegym/) (third-party listing) | 18 short games | ? | Adaptive difficulty | ? | Free 3 games a day; about $13.95/month, $74.95/year | Gamified / daily limit, subscription (reviewer's view; user reviews ?) |
| [EarMaster](https://apps.apple.com/us/app/earmaster-ear-training/id1105030163) | Intervals, chords, progressions, sing from score, rhythm | Pitch and timing feedback for singing; else ? | Courses and custom exercises | Touch, MIDI, mic | Free; modules $1.99–14.99 | 4.6 (438). Well-built exercises / pitch detection misreads voice; inversion feedback confusing |
| [Tenuto](https://apps.apple.com/us/app/tenuto/id459313476) | Hear interval, scale or chord; tap its name | ? | User-set parameters | Touch, Bluetooth MIDI | $4.99 | 4.7 (681). Customisable / defaults overwhelming; [five ear exercises](https://www.musictheory.net/products/tenuto) among 24 |
| [Chet](https://apps.apple.com/us/app/chet-ear-training/id1405525467) | Multiple choice or play-back, includes progressions and tunes | Wrong lowers score | Paths, spaced repetition in practice mode | Virtual piano, guitar, bass; MIDI; singing | Free | 4.8 (2.4K). Quick progress / jazz melodic minor default (since addressed) |
| [SoundGym](https://monosounds.studio/is-soundgym-worth-it/) (written by a competitor) | Hear a processed sound, guess the EQ, compression etc. | Told right or wrong; score changes | Randomised settings, daily workout | Browser | $24.95/month, $142/year | Competition / measures more than teaches; mixing skills, not transcription |
| [Complete Ear Trainer](https://apps.apple.com/us/app/complete-ear-trainer/id1012455471) | Drill on intervals, chords, scales, dictation, progressions | Stars; one drill allows no cadence replay after an error | Fixed chapters, 3 stars to unlock | Touch | Free first chapters; $6.99 | 4.7 (204). Game-like / steep curve |
| [Chord Crush](https://www.hooktheory.com/chord-crush) | Real-song excerpt with missing chords; drag them in | Right raises rating; repeated misses change puzzle type | Rating-matched | Touch, web | 5 puzzles a day free; $49 or $79/year | Vendor-picked praise only; independent complaints ? |
| [Relative Train](https://relative-app.com/en/apps-to-hear-chord-progressions) (maker's own page) | Song excerpt; identify degrees and chords, bass first | ? | ? | Web | Free; $5/month | Reviews ? |
| [ずっしーの音感トレーニング](https://apps.apple.com/jp/app/id1453413519) | Phrase over backing music; tap the note on a keyboard | Wrong ends the round and shows the answer | Stages, from do-ending phrases outward | Touch | Free, coins ¥150–3,500 | 4.7 (3,356). Helps find keys for 耳コピ / [backing too loud, no silent option, small keys, no retry of missed items](https://applion.jp/iphone/app/1453413519/review/) |
| [Harmonize](https://apps.apple.com/jp/app/id965614965) | Hear a tone, slide until beating stops | Answer is the matched pitch | ? | Touch slider | Free; upgrades ¥500–1,000 once | 4.5 (2,458). Fun / tuning system unclear, wants visual cue |

Reddit threads and Google Play reviews: unknown (not reachable).

### What nobody does well

This is a judgement from the pages above, not a test of the apps.

1. Join melody degree, bass and chord on one phrase. Most drill them separately.
2. Start from J-pop and anime idiom (III7, iv, key lifts) with named progressions.
3. Explain after a miss by replaying the two confused options. Not described on any page opened.
4. Show a held-out measure of whether skill carries to unfamiliar songs.
5. Say how the next question is chosen.
6. Offer real backing textures and many timbres for degree drills.
7. Cover English and Japanese with a phone-first web app.

## C. Harmony of J-pop and anime songs

Lowercase numerals are minor chords. Japanese pages often omit the "m".

| Name | Degrees sources agree on | Disagreements and variants |
|---|---|---|
| 王道進行 / 4536 / royal road | IV–V–iii–vi ([Wikipedia](https://en.wikipedia.org/wiki/Royal_road_progression), [school page](https://music-color.jp/column/chord/06-progressions.html), [JBG](https://jbg-ongakuin.com/staff-blog/20250808/)) | Often IVM7–V7–iii7–vi; V in third inversion; III7 or I for the third chord |
| 小室進行 / 6451 | vi–IV–V–I ([school page](https://music-color.jp/column/chord/06-progressions.html), [JBG](https://jbg-ongakuin.com/staff-blog/20250808/)) | Also shown without the final I |
| 丸サ (丸の内) / Just the Two of Us / 4361 | IVM7–III7–vi7–I7 | [One page](https://music-color.jp/column/notation/marunouchi-progression.html) gives IVM7–III7–vi7–v7–I7 as the form matching the 1980 song. [Another](https://nayutas.net/school/machida/blog/31231/) says 丸サ holds I7 while the older song splits v7/I7 |
| カノン進行 | I–V–vi–iii–IV–I–IV–V ([school page](https://music-color.jp/column/chord/06-progressions.html)) | A [student wiki](https://wikiwiki.jp/hokudaimsc/%E3%82%B3%E3%83%BC%E3%83%89%E9%80%B2%E8%A1%8C(01)) ends it ii–V7 and also calls it 大逆循環 |
| 純情進行 | Canon with a stepwise falling bass: I–V/vii–vi–iii/v–IV–I/iii–ii–V ([wiki](https://wikiwiki.jp/hokudaimsc/%E3%82%B3%E3%83%BC%E3%83%89%E9%80%B2%E8%A1%8C(01)), [blog](https://pikachauryo.com/498.html)) | The blog says the term is not general usage |
| 1564 / axis | I–V–vi–IV ([page](https://howto.mikke-music.jp/howtos/ERmURxA)) | [mikke](https://howto.mikke-music.jp/howtos/ERmURxA) calls it ポップパンク; [bassnote](https://bassnote.jp/blog/chord-progression/) calls 1564 "Let It Be" and reserves ポップパンク for 6415 |

Colour chords and devices:

- **Secondary dominants** III7→vi, VI7→ii, II7→V ([article](https://code-and-design.jp/blog/borrowed-chords-modulation.html)).
- **Borrowed** iv (often IV–iv–I), ♭VI–♭VII–I; **passing diminished** such as I–♯i°–ii ([same](https://code-and-design.jp/blog/borrowed-chords-modulation.html)).
- **Slash chords and sus4:** one [song analysis](http://japanesesongs.jp/%E6%81%8B%E3%80%81%E3%81%AF%E3%81%98%E3%82%81%E3%81%BE%E3%81%97%E3%81%9F%E3%80%82%E3%82%B3%E3%83%BC%E3%83%89%E9%80%B2%E8%A1%8C%E5%88%86%E6%9E%90/) shows I/iii, III7/♯V, vi7/V, ii7/V, III7sus4→III7, V7sus4 and Isus4.
- **Key lift:** a semitone is a J-pop staple, often pivoting old V to new V ([SoundQuest](https://soundquest.jp/quest/chord/chord-mv4/modulation-in-pops-2/)). Another [guide](https://song.atono.jp/2026/11/05/modulation-how-to-raise-chorus/) uses semitone for the last chorus, whole tone for upbeat songs (before a chorus) and minor third for scene changes. How often each occurs: unknown.

Statistics:

- [Wikipedia](https://en.wikipedia.org/wiki/Royal_road_progression), citing Ramage 2023 (article not opened): the royal road appears in 40% of Japan's top-20 best-selling singles of all time and in 23% of yearly top-selling songs 1989–2019. The first figure is only about 8 songs.
- A [corpus paper](https://ceur-ws.org/Vol-3834/paper133.pdf) on 2,419 Japanese songs (1927–2019) finds chord use became more even, mostly between the 1970s and mid-1990s. It gives no progression counts usable here.
- **Bass lines counted by hand** in the 1,153 tracks of the pop'n music soundtracks 1 to 20, which hold game music, J-pop and anime themes ([Basement Times](https://basement-times.com/post-3957/)): 4-5-3-6 in 169, 4-5-6 in 104, 4-4-3-6 in 84, 2-5-1-4 in 47, 1-7-6-5-4-3-2-5 in 35, 6-♯5-5-♯4 in 34, 2-5-3-6 in 32, 6-4-5-1 in 31, 6-4-5-3 or 6-2-5-3 in 27, ♭6-♭7-1 in 26, 4-3-2-1 in 23, 6-4-2-3 or 6-4-7-3 in 21, 6-5-4-3-2-1-7-3 and 2-3-4-5-6 in 19 each, 2-5-1-6 and 6-5-4-3 in 18 each, 6-2-5-1 in 15.
- **Chorus chords of 2024 hits** ([school study](https://handa-h.jp/wp-content/uploads/2026/03/fe80ca2f5ae036b7498fe8ee03bb320d.pdf), only 364 bars): 4-5-3-6 7.69 %, 6-4-5-1 3.29 %, 1-4-5-1 2.47 %, each as share of all bars.
- **Fifty J-pop hits** ([list by order of use, no counts](https://composing101.sakuraweb.com/chords-list)): IV–V–iii–vi, IV–I–V–vi, IV–V–III–vi, vi–IV–V–I, vi–iii–IV–V, IV–V–vi–iii, I/3–IV–V–vi, vi–V–IV–I, ii–iii–IV–V, IV–III7–vi–I, I–V–IV–I, I–IV–V–I.
- Counts for anime songs alone: none found that could be opened.

What the app does with it: 34 progressions, the more often counted ones two or three times as likely, each as plain triads from the first day and with sevenths once those are open. About half of the daily lines are one of them, the others are walked freely so that nobody can guess. Not in the app yet, because they need chords over a foreign bass: 6-♯5-5-♯4 and 1-7-♭7-6.

## D. Sound

| Library | Licence | Size | Layers / samples | Format |
|---|---|---|---|---|
| [FreePats Upright KW](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) | CC0 | 2.9 MiB small; 32 MiB best (FLAC) | 2 (best); count unknown | SFZ, SF2 |
| [Salamander Grand](https://github.com/sfzinstruments/SalamanderGrandPiano) | CC BY 3.0, **attribution** | [394 MiB 16-bit WAV, 707 MiB FLAC, 296 MiB SF2](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) | 16 layers, sampled in minor thirds | SFZ |
| [Splendid Grand](https://github.com/sfzinstruments/SplendidGrandPiano) | "Public domain by AKAI" claim, no formal licence in the [web copy](https://github.com/smpldsnds/sfzinstruments-splendid-grand-piano): **unclear** | 256 MB set; [repo 72,763 KB](https://api.github.com/repos/sfzinstruments/SplendidGrandPiano) | 4 + 1 filtered | FLAC; Ogg/M4A in web copy |
| [FreePats finger bass YR](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html) | CC0 | 3.1 MiB FLAC, 5.1 MiB WAV | unknown | SFZ, SF2 |
| [VCSL](https://github.com/sgossner/VCSL) | CC0 | about 20–75 MB per instrument | varies | WAV, SFZ release |
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) | CC0 | [repo about 2.3 GB](https://api.github.com/repos/sgossner/VSCO-2-CE) | unknown | SFZ and samples |
| [jRhodes3d electric piano](https://github.com/sfzinstruments/jlearman.jRhodes3d) | [Samples CC BY, 4.0 when redistributed](https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3d/master/LICENSE), **attribution** | 22 MB mono, 36 MB stereo | up to 5 | FLAC |
| [GregSullivan E-Pianos](https://github.com/sfzinstruments/GregSullivan.E-Pianos) (CP80, Pianet, Wurlitzer) | CC BY 3.0, **attribution** | unknown | unknown | FLAC, SFZ |
| [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) (19, incl. electric bass, guitars) | Stated CC BY 3.0 (code MIT); [mixed sources](https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/sample-source-info.txt) with no per-source licence: **unclear** | [repo about 1.7 GB](https://api.github.com/repos/nbrosowsky/tonejs-instruments) | unknown | mp3, ogg |
| [FluidR3_GM for web](https://github.com/gleitz/midi-js-soundfonts) | Listed CC BY 3.0 there; [Debian source is MIT-style](https://sources.debian.org/src/fluid-soundfont/3.1-6/COPYING/) | 148 MB source SF2 | unknown | rendered MP3-in-JS (inferred) |
| [MusyngKite, FatBoy](https://github.com/gleitz/midi-js-soundfonts) | CC BY-SA 3.0, **share-alike** | 1.75 GB, 320 MB sources | unknown | same |

[smplr](https://github.com/danigb/smplr) (MIT code) loads several of these; check each sample licence separately. Subset and transcode to the app's range; resulting download size is unknown until measured.

## E. Browsers

### Silent switch on iPhone

- The default audio session `ambient` is muted by the ringer switch; `navigator.audioSession.type = "playback"` avoids that ([WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), resolved).
- Version: [caniuse](https://caniuse.com/mdn-api_navigator_audiosession) lists iOS Safari 16.4+; the WebKit bug comment says iOS 17. An [author's BrowserStack test](https://joellof.com/blog/iphone-silent-switch/) played on iOS 16 and stayed muted on 15.
- `playback` interrupts other apps' audio, and while held, `getUserMedia` rejects ([write-up](https://blog.lans.cloud/ios-silent-switch-web-audio)). Use `play-and-record` or release it before asking for the mic.
- Fallback for older Safari: a silent `<audio>` element started in a tap and kept looping ([same](https://blog.lans.cloud/ios-silent-switch-web-audio)). Test on a real phone.

### Web MIDI

| Browser | Support ([caniuse](https://caniuse.com/midi)) |
|---|---|
| Chrome 43+, Edge 79+, Opera 30+, Firefox 108+, Samsung Internet 4+, Chrome for Android | yes |
| Safari macOS, Safari iOS | no |
| Other iOS browsers | not listed; a separate app such as [MIDIWeb Browser](https://apps.apple.com/us/app/midiweb-browser/id6757226617) adds it |

It needs HTTPS and a permission prompt ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API)).

### Microphone pitch detection

| Option | Method | Licence | Size |
|---|---|---|---|
| [pitchy](https://github.com/ianprime0509/pitchy) | McLeod; returns pitch and clarity | [0BSD](https://raw.githubusercontent.com/ianprime0509/pitchy/main/package.json); one dependency, fft.js | unknown |
| [pitchfinder](https://raw.githubusercontent.com/peterkhayes/pitchfinder/master/package.json) | includes YIN | "GNU v3", **copyleft** | unknown |
| CREPE tiny | neural | [MIT](https://raw.githubusercontent.com/marl/crepe/master/LICENSE) | [about 1.9 MB ONNX](https://webai.show/models/pitch-detection/), plus runtime |

- Ask for `echoCancellation`, `noiseSuppression` and `autoGainControl` all false. A [project's compatibility check](https://github.com/codyjohnsontx/riffbook/issues/6) says Safari supports only the first and that capture can degrade even with it off. Read `track.getSettings()` and test on a phone.
- Accuracy of these libraries on phone microphones for sung notes: unknown.

## Contradictions between sources

- Interval drill: Chenette (via Karpinski) says isolated interval naming links little to tonal hearing; a Nichols & Springer 2022 title says interval identification predicts dictation success (text not opened, correlational).
- Feedback: apps and intuition show the correct answer; Chandrasekaran's tone study found bare right/wrong learned faster.
- Interleaving: helps in Wong (without aids) and the meta-analysis; no lasting difference in Obasih; blocking favoured in some speech studies.
- A [2026 review](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1740840/full) says Wong found blocking better for immediate accuracy; the abstract does not say that.
- audioSession version: 16.4 versus iOS 17.
- FluidR3 licence: CC BY 3.0 versus MIT-style.
- Progression names: 丸サ with or without v7; ポップパンク for 1564 or 6415.
- [Muse Eek](https://muse-eek.com/faq/avoiding-resolving-to-the-tonic-during-ear-training/) advises against resolving to the tonic as too slow for real music, against the Benbassat method.

## Not found

- Controlled comparison of functional versus interval training.
- Any study of wrong-versus-right audio replay or contrast pairs for musical items.
- Longitudinal evidence that sing-back improves dictation.
- Transfer from item drills to transcribing real songs.
- FSRS, SM-2 or knowledge tracing validated on listening skills.
- Full texts or N for Wong et al.; the Wilson paper itself; Ramage's article; Klonoski, Rogers, Butler, and Covington & Lord.
- Reddit and Google Play reviews; after-answer behaviour for most apps.
- Corpus frequencies of named progressions and key lifts in anime songs.

## Sources opened

Pages whose content was read, including ones that only informed background. Several journal and vendor sites refused automated access.

1. https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html
2. https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1216237008&disposition=inline
3. https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12341474/fullTextXML
4. https://www.ebi.ac.uk/europepmc/webservices/rest/PMC4989027/fullTextXML
5. https://api.crossref.org/works/10.1177/0305735620922595
6. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0126412
7. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0036929
8. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0011181
9. https://discovery.ucl.ac.uk/id/eprint/10173499/1/Dick_Auditory%20category%20learning%20is%20robust%20across%20training%20regimes_VoR.pdf
10. https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf
11. https://www.evullab.org/pdf/CepedaPashlerVulWixtedRohrer-PB-2006.pdf
12. https://csd.utexas.edu/sites/default/files/pbr.pdf
13. https://eric.ed.gov/?q=Preparatory+Singing+Pattern+Melodic+Dictation&id=EJ1061398
14. https://www.sciencedaily.com/releases/2019/11/191105113457.htm
15. http://bdml.stanford.edu/twiki/pub/Haptics/DetectionThreshold/psychoacoustics.pdf
16. https://metricgate.com/docs/transformed-up-down-staircase-levitt/
17. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1740840/full
18. https://github.com/open-spaced-repetition/awesome-fsrs/wiki/ABC-of-FSRS
19. https://kellmanlab.psych.ucla.edu/files/mettler_kellman_2014.pdf
20. https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf
21. https://apps.apple.com/us/app/functional-ear-trainer/id1088761926
22. https://apps.apple.com/au/app/1088761926?see-all=reviews&platform=iphone
23. https://apps.apple.com/us/app/sonofield-ear-trainer/id6740409139
24. https://sonofield.com/apps/ear-trainer
25. https://sonofield.com/apps/ear-trainer/pro
26. https://upsound.org/en/software/tonegym/
27. https://apps.apple.com/us/app/earmaster-ear-training/id1105030163
28. https://www.musictheory.net/products/tenuto
29. https://apps.apple.com/us/app/tenuto/id459313476
30. https://apps.apple.com/us/app/chet-ear-training/id1405525467
31. https://monosounds.studio/is-soundgym-worth-it/
32. https://apps.apple.com/us/app/complete-ear-trainer/id1012455471
33. https://www.hooktheory.com/chord-crush
34. https://relative-app.com/en/apps-to-hear-chord-progressions
35. https://relative-app.com/en/
36. https://apps.apple.com/jp/app/id1453413519
37. https://applion.jp/iphone/app/1453413519/review/
38. https://apps.apple.com/jp/app/id965614965
39. https://muse-eek.com/faq/avoiding-resolving-to-the-tonic-during-ear-training/
40. https://en.wikipedia.org/wiki/Royal_road_progression
41. https://music-color.jp/column/chord/06-progressions.html
42. https://music-color.jp/column/notation/marunouchi-progression.html
43. https://nayutas.net/school/machida/blog/31231/
44. https://jbg-ongakuin.com/staff-blog/20250808/
45. https://bassnote.jp/blog/chord-progression/
46. https://howto.mikke-music.jp/howtos/ERmURxA
47. https://pikachauryo.com/498.html
48. https://wikiwiki.jp/hokudaimsc/%E3%82%B3%E3%83%BC%E3%83%89%E9%80%B2%E8%A1%8C(01)
49. http://japanesesongs.jp/%E6%81%8B%E3%80%81%E3%81%AF%E3%81%98%E3%82%81%E3%81%BE%E3%81%97%E3%81%9F%E3%80%82%E3%82%B3%E3%83%BC%E3%83%89%E9%80%B2%E8%A1%8C%E5%88%86%E6%9E%90/
50. https://code-and-design.jp/blog/borrowed-chords-modulation.html
51. https://soundquest.jp/quest/chord/chord-mv4/modulation-in-pops-2/
52. https://song.atono.jp/2026/11/05/modulation-how-to-raise-chorus/
53. https://ceur-ws.org/Vol-3834/paper133.pdf
54. https://github.com/sfzinstruments/SalamanderGrandPiano
55. https://api.github.com/repos/sfzinstruments/SalamanderGrandPiano
56. https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html
57. https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html
58. https://github.com/sgossner/VCSL
59. https://github.com/sgossner/VSCO-2-CE
60. https://api.github.com/repos/sgossner/VSCO-2-CE
61. https://github.com/sfzinstruments/SplendidGrandPiano
62. https://api.github.com/repos/sfzinstruments/SplendidGrandPiano
63. https://github.com/smpldsnds/sfzinstruments-splendid-grand-piano
64. https://github.com/sfzinstruments/jlearman.jRhodes3d
65. https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3d/master/LICENSE
66. https://github.com/sfzinstruments/GregSullivan.E-Pianos
67. https://github.com/nbrosowsky/tonejs-instruments
68. https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/sample-source-info.txt
69. https://api.github.com/repos/nbrosowsky/tonejs-instruments
70. https://github.com/gleitz/midi-js-soundfonts
71. https://sources.debian.org/src/fluid-soundfont/3.1-6/COPYING/
72. https://github.com/danigb/smplr
73. https://bugs.webkit.org/show_bug.cgi?id=237322
74. https://caniuse.com/mdn-api_navigator_audiosession
75. https://blog.lans.cloud/ios-silent-switch-web-audio
76. https://joellof.com/blog/iphone-silent-switch/
77. https://caniuse.com/midi
78. https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API
79. https://apps.apple.com/us/app/midiweb-browser/id6757226617
80. https://github.com/ianprime0509/pitchy
81. https://raw.githubusercontent.com/ianprime0509/pitchy/main/package.json
82. https://raw.githubusercontent.com/peterkhayes/pitchfinder/master/package.json
83. https://raw.githubusercontent.com/marl/crepe/master/LICENSE
84. https://webai.show/models/pitch-detection/
85. https://github.com/codyjohnsontx/riffbook/issues/6
