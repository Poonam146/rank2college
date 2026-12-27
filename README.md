# Rank2College — JEE Main cutoff explorer

[Open the predictor](https://rank2college-tau.vercel.app/predictor) · [Official JoSAA opening and closing ranks](https://josaa.nic.in/or-cr/)

Search past cutoffs by institute, branch or state. Choose **Browse IIIT cutoffs** to compare programmes without entering a rank, or **Predict My Colleges** to see where your rank falls within the published opening and closing ranks.

## Data coverage

| JoSAA year | Round | Cutoff rows | Source |
| --- | ---: | ---: | --- |
| 2026 (default) | 5 | 9,556 | [JoSAA 2026](https://josaa.admissions.nic.in/Applicant/SeatAllotmentResult/currentorcr.aspx) |
| 2025 | 6 | 8,829 | [JoSAA archive](https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx) |
| 2024 | 5 | 8,233 | [Original dataset](public/orcrdata.csv) |

The 2025 and 2026 files use the seven published JoSAA fields with whitespace normalized. State and institute type are added for filtering. Each file covers the NIT system (including IIEST), IIITs and other GFTIs. The IIIT view includes all 26 IIIT entries plus Naya Raipur and Bhubaneswar, which retain their GFTI designation. Institutes with separate admissions, IITs, IISc and CSAB special rounds are outside this dataset.

## Using the predictor

1. Choose a year, seat category and gender. For example, browse OPEN, Gender-Neutral seats and search for **Bhagalpur CSE**.
2. For rank matching, enter the rank for your seat category, select a college type and domicile, then submit.
3. Select the heart on a programme to save it in this browser. Favourites keep each year and quota separate.

Rank matching is a historical range check. The chance label describes position within that range, not a calibrated admission probability. A rank better than the opening rank can also be absent. Check quota eligibility and current counselling rules with JoSAA before making choices.

## Local development

```sh
git clone https://github.com/Poonam146/rank2college.git
cd rank2college
npm ci
npm run dev
```

Open [the local predictor](http://localhost:3000/predictor). Run the dataset and filtering tests from the repository root.

```sh
node --test tests/predictor.test.mjs
npm run build
```

## 🤝 About the Developer

**Developed by [Poonam
Mahawar](https://www.linkedin.com/in/poonam-mahawar/)**\
IIIT Bhagalpur, Batch of 2027

------------------------------------------------------------------------

## 📄 License

This project is open-source and available under the [MIT
License](LICENSE).


------------------------------------------------------------------------
