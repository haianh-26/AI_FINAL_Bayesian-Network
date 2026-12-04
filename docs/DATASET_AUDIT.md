# Dataset Audit - HealthCheck Bayesian Network

_Generated automatically by `backend/ml/preprocessing/audit.py` on 2026-12-04 13:04 UTC. Every figure below is computed directly from the files on disk._

## 1. Files located in the workspace

| Dataset | File name | Extension | Path (relative to project root) | Size | Format |
|---|---|---|---|---|---|
| Training | Training.csv | .csv | `./Training.csv` | 1,380,256 bytes | Comma-separated text with header row |
| Testing | Testing.csv | .csv | `./Testing.csv` | 13,781 bytes | Comma-separated text with header row |

The original files are read-only inputs: they are never renamed, moved or modified. Cleaned copies are written to `datasets/processed/`.

## 2. Raw structure

| Dataset | Rows | Columns (as parsed by pandas) | Data types | Missing cells | Duplicate rows |
|---|---|---|---|---|---|
| Training | 4920 | 134 | int64: 132, object: 1, float64: 1 | 4920 | 4616 |
| Testing | 42 | 133 | int64: 132, object: 1 | 0 | 0 |

- **Training missing values by column:** `Unnamed: 133` = 4920
- **Testing:** no missing values.

- **Target disease column:** `prognosis` (detected automatically; it is the only text column). It is renamed to `disease` internally.
- **Symptom feature columns:** all remaining columns are integer-coded 0/1 symptom indicators.

## 3. Invalid or inconsistent values found

### 3.1 Duplicated header in the raw files

- Training: header names that appear more than once: `fluid_overload`
- Testing: header names that appear more than once: `fluid_overload`

- Training: columns `fluid_overload`, `fluid_overload.1` (pandas names) both normalise to `fluid_overload`. Positive counts per source column: [0, 114]; after logical OR: 114.
- Testing: columns `fluid_overload`, `fluid_overload.1` (pandas names) both normalise to `fluid_overload`. Positive counts per source column: [0, 1]; after logical OR: 1.

Decision: the two copies are merged with a logical OR into a single `fluid_overload` node, because a Bayesian Network cannot contain two nodes with the same name and the first copy carries no information in Training.

### 3.2 Empty trailing column

- Training dropped empty columns: ['Unnamed: 133'] (caused by a trailing comma on every line; 100 % missing).
- Testing dropped empty columns: none.

### 3.3 Irregular column names

| Raw column name | Normalised name |
|---|---|
| `spotting_ urination` | `spotting_urination` |
| `foul_smell_of urine` | `foul_smell_of_urine` |
| `toxic_look_(typhos)` | `toxic_look_typhos` |
| `dischromic _patches` | `dischromic_patches` |

### 3.4 Disease label whitespace

- Training: `'(vertigo) Paroymsal  Positional Vertigo' -> '(vertigo) Paroymsal Positional Vertigo'`; `'Diabetes ' -> 'Diabetes'`; `'Hypertension ' -> 'Hypertension'`
- Testing: `'(vertigo) Paroymsal  Positional Vertigo' -> '(vertigo) Paroymsal Positional Vertigo'`; `'Diabetes ' -> 'Diabetes'`; `'Hypertension ' -> 'Hypertension'`

Labels keep their original spelling (e.g. `Peptic ulcer diseae`, `Osteoarthristis`); readable names are provided by the knowledge base so the model identifiers match the data exactly.

### 3.5 Symptom values

All symptom cells in both files contain only the integers 0 and 1 (validated during preprocessing; a non-binary value would abort the pipeline).

- Constant symptom features in Training after merging: none.
- Groups of symptom columns that are **identical on every Training row** (perfectly correlated; 6 groups):
  - `brittle_nails`, `enlarged_thyroid`, `swollen_extremeties`
  - `coma`, `stomach_bleeding`
  - `congestion`, `loss_of_smell`, `redness_of_eyes`, `runny_nose`, `sinus_pressure`, `throat_irritation`
  - `increased_appetite`, `polyuria`
  - `palpitations`, `slurred_speech`
  - `receiving_blood_transfusion`, `receiving_unsterile_injections`

These groups strongly violate the Naive Bayes conditional-independence assumption: selecting all members of a group counts the same evidence several times, which makes posteriors over-confident.

## 4. Cleaned datasets

| Dataset | Rows | Symptom features | Disease classes | Duplicate rows | Unique rows | Symptoms per row (min / mean / max) |
|---|---|---|---|---|---|---|
| Training | 4920 | 131 | 41 | 4616 | 304 | 3 / 7.45 / 17 |
| Testing | 42 | 131 | 41 | 0 | 42 | 4 / 7.79 / 17 |

**Duplicate rows:** 4,616 of 4,920 Training rows (93.8%) are exact duplicates. They are **kept**, because removing them would silently discard most of the dataset and would change the class frequencies encoded by the author. Their effect is documented in `MODEL_EVALUATION.md`.

**Conflicting patterns:** 0 identical symptom vectors are labelled with more than one disease in Training.

## 5. Class distribution

| Disease label | Training rows | Unique Training patterns | Testing rows |
|---|---|---|---|
| (vertigo) Paroymsal Positional Vertigo | 120 | 7 | 1 |
| AIDS | 120 | 5 | 1 |
| Acne | 120 | 5 | 1 |
| Alcoholic hepatitis | 120 | 8 | 1 |
| Allergy | 120 | 5 | 1 |
| Arthritis | 120 | 6 | 1 |
| Bronchial Asthma | 120 | 7 | 1 |
| Cervical spondylosis | 120 | 6 | 1 |
| Chicken pox | 120 | 10 | 1 |
| Chronic cholestasis | 120 | 8 | 1 |
| Common Cold | 120 | 9 | 1 |
| Dengue | 120 | 10 | 1 |
| Diabetes | 120 | 9 | 1 |
| Dimorphic hemmorhoids(piles) | 120 | 6 | 1 |
| Drug Reaction | 120 | 6 | 1 |
| Fungal infection | 120 | 5 | 2 |
| GERD | 120 | 7 | 1 |
| Gastroenteritis | 120 | 5 | 1 |
| Heart attack | 120 | 5 | 1 |
| Hepatitis B | 120 | 9 | 1 |
| Hepatitis C | 120 | 7 | 1 |
| Hepatitis D | 120 | 10 | 1 |
| Hepatitis E | 120 | 9 | 1 |
| Hypertension | 120 | 6 | 1 |
| Hyperthyroidism | 120 | 9 | 1 |
| Hypoglycemia | 120 | 9 | 1 |
| Hypothyroidism | 120 | 8 | 1 |
| Impetigo | 120 | 6 | 1 |
| Jaundice | 120 | 9 | 1 |
| Malaria | 120 | 8 | 1 |
| Migraine | 120 | 10 | 1 |
| Osteoarthristis | 120 | 7 | 1 |
| Paralysis (brain hemorrhage) | 120 | 5 | 1 |
| Peptic ulcer diseae | 120 | 7 | 1 |
| Pneumonia | 120 | 9 | 1 |
| Psoriasis | 120 | 7 | 1 |
| Tuberculosis | 120 | 9 | 1 |
| Typhoid | 120 | 9 | 1 |
| Urinary tract infection | 120 | 5 | 1 |
| Varicose veins | 120 | 8 | 1 |
| hepatitis A | 120 | 9 | 1 |

- Training imbalance ratio (max / min class count): 1.00 - the classes are perfectly balanced, so the learned prior P(Disease) is uniform.
- Testing imbalance ratio: 2.00.
- Testing labels absent from Training: none.

## 6. Training vs. Testing schema

- Columns only in Training (raw): ['Unnamed: 133']
- Columns only in Testing (raw): none
- Column order identical (ignoring Training's empty column): True
- After cleaning, Testing features dropped: none; Training features missing in Testing: none.

## 7. Overlap and potential leakage

- Testing rows identical (symptoms **and** label) to at least one Training row: **41 of 42**.
- Testing symptom vectors that also occur in Training: **41 of 42**.
- Testing rows whose symptom vector never occurs in Training: row index(es) [41].

This is an inherent property of the supplied datasets, not of the pipeline: the Testing file was drawn from the same small set of symptom templates as Training. No Testing information is used to fit the model, but accuracy on Testing therefore measures recall of known patterns, **not** generalisation to new patients. `MODEL_EVALUATION.md` adds two complementary analyses that do not rely on this overlap (pattern-grouped cross-validation inside Training and partial-evidence robustness on Testing).

## 8. Suitability for the proposed Bayesian Network

- **Suitable.** Every feature is a binary symptom indicator and there is a single categorical disease target, which maps directly onto a Naive Bayes-structured Bayesian Network (Disease -> each symptom) with binary child nodes.
- 0 in the data means *symptom not recorded for this record*. The application treats an unselected symptom as *unknown* and marginalises it, which is the cautious interpretation.
- Limitations: very few distinct patterns per disease, perfectly correlated symptom groups, and near-total Train/Test overlap. The model can learn these associations but its reported Testing accuracy should not be read as clinical validity.

## 9. Final symptom feature list

131 features (all `int` 0/1). Positive counts are from Training.

| # | Feature | Positive rows in Training |
|---|---|---|
| 1 | `abdominal_pain` | 1032 |
| 2 | `abnormal_menstruation` | 240 |
| 3 | `acidity` | 222 |
| 4 | `acute_liver_failure` | 114 |
| 5 | `altered_sensorium` | 114 |
| 6 | `anxiety` | 114 |
| 7 | `back_pain` | 228 |
| 8 | `belly_pain` | 114 |
| 9 | `blackheads` | 108 |
| 10 | `bladder_discomfort` | 114 |
| 11 | `blister` | 114 |
| 12 | `blood_in_sputum` | 120 |
| 13 | `bloody_stool` | 114 |
| 14 | `blurred_and_distorted_vision` | 342 |
| 15 | `breathlessness` | 450 |
| 16 | `brittle_nails` | 120 |
| 17 | `bruising` | 114 |
| 18 | `burning_micturition` | 216 |
| 19 | `chest_pain` | 696 |
| 20 | `chills` | 798 |
| 21 | `cold_hands_and_feets` | 114 |
| 22 | `coma` | 120 |
| 23 | `congestion` | 120 |
| 24 | `constipation` | 228 |
| 25 | `continuous_feel_of_urine` | 114 |
| 26 | `continuous_sneezing` | 222 |
| 27 | `cough` | 564 |
| 28 | `cramps` | 114 |
| 29 | `dark_urine` | 570 |
| 30 | `dehydration` | 108 |
| 31 | `depression` | 234 |
| 32 | `diarrhoea` | 564 |
| 33 | `dischromic_patches` | 108 |
| 34 | `distention_of_abdomen` | 114 |
| 35 | `dizziness` | 336 |
| 36 | `drying_and_tingling_lips` | 114 |
| 37 | `enlarged_thyroid` | 120 |
| 38 | `excessive_hunger` | 462 |
| 39 | `extra_marital_contacts` | 108 |
| 40 | `family_history` | 228 |
| 41 | `fast_heart_rate` | 234 |
| 42 | `fatigue` | 1932 |
| 43 | `fluid_overload` | 114 |
| 44 | `foul_smell_of_urine` | 102 |
| 45 | `headache` | 1134 |
| 46 | `high_fever` | 1362 |
| 47 | `hip_joint_pain` | 114 |
| 48 | `history_of_alcohol_consumption` | 114 |
| 49 | `increased_appetite` | 120 |
| 50 | `indigestion` | 222 |
| 51 | `inflammatory_nails` | 114 |
| 52 | `internal_itching` | 114 |
| 53 | `irregular_sugar_level` | 114 |
| 54 | `irritability` | 474 |
| 55 | `irritation_in_anus` | 114 |
| 56 | `itching` | 678 |
| 57 | `joint_pain` | 684 |
| 58 | `knee_pain` | 114 |
| 59 | `lack_of_concentration` | 114 |
| 60 | `lethargy` | 456 |
| 61 | `loss_of_appetite` | 1152 |
| 62 | `loss_of_balance` | 342 |
| 63 | `loss_of_smell` | 120 |
| 64 | `malaise` | 702 |
| 65 | `mild_fever` | 354 |
| 66 | `mood_swings` | 228 |
| 67 | `movement_stiffness` | 114 |
| 68 | `mucoid_sputum` | 114 |
| 69 | `muscle_pain` | 474 |
| 70 | `muscle_wasting` | 108 |
| 71 | `muscle_weakness` | 234 |
| 72 | `nausea` | 1146 |
| 73 | `neck_pain` | 228 |
| 74 | `nodal_skin_eruptions` | 108 |
| 75 | `obesity` | 228 |
| 76 | `pain_behind_the_eyes` | 120 |
| 77 | `pain_during_bowel_movements` | 114 |
| 78 | `pain_in_anal_region` | 114 |
| 79 | `painful_walking` | 228 |
| 80 | `palpitations` | 120 |
| 81 | `passage_of_gases` | 114 |
| 82 | `patches_in_throat` | 108 |
| 83 | `phlegm` | 354 |
| 84 | `polyuria` | 120 |
| 85 | `prominent_veins_on_calf` | 114 |
| 86 | `puffy_face_and_eyes` | 114 |
| 87 | `pus_filled_pimples` | 108 |
| 88 | `receiving_blood_transfusion` | 120 |
| 89 | `receiving_unsterile_injections` | 120 |
| 90 | `red_sore_around_nose` | 114 |
| 91 | `red_spots_over_body` | 234 |
| 92 | `redness_of_eyes` | 120 |
| 93 | `restlessness` | 228 |
| 94 | `runny_nose` | 120 |
| 95 | `rusty_sputum` | 120 |
| 96 | `scurring` | 108 |
| 97 | `shivering` | 108 |
| 98 | `silver_like_dusting` | 114 |
| 99 | `sinus_pressure` | 120 |
| 100 | `skin_peeling` | 114 |
| 101 | `skin_rash` | 786 |
| 102 | `slurred_speech` | 120 |
| 103 | `small_dents_in_nails` | 114 |
| 104 | `spinning_movements` | 108 |
| 105 | `spotting_urination` | 108 |
| 106 | `stiff_neck` | 228 |
| 107 | `stomach_bleeding` | 120 |
| 108 | `stomach_pain` | 222 |
| 109 | `sunken_eyes` | 108 |
| 110 | `sweating` | 678 |
| 111 | `swelled_lymph_nodes` | 348 |
| 112 | `swelling_joints` | 228 |
| 113 | `swelling_of_stomach` | 114 |
| 114 | `swollen_blood_vessels` | 108 |
| 115 | `swollen_extremeties` | 120 |
| 116 | `swollen_legs` | 114 |
| 117 | `throat_irritation` | 120 |
| 118 | `toxic_look_typhos` | 114 |
| 119 | `ulcers_on_tongue` | 108 |
| 120 | `unsteadiness` | 114 |
| 121 | `visual_disturbances` | 114 |
| 122 | `vomiting` | 1914 |
| 123 | `watering_from_eyes` | 108 |
| 124 | `weakness_in_limbs` | 108 |
| 125 | `weakness_of_one_body_side` | 108 |
| 126 | `weight_gain` | 114 |
| 127 | `weight_loss` | 456 |
| 128 | `yellow_crust_ooze` | 114 |
| 129 | `yellow_urine` | 114 |
| 130 | `yellowing_of_eyes` | 816 |
| 131 | `yellowish_skin` | 912 |

## 10. Raw column names

Training header (134 fields, including the empty trailing field):

```text
itching, skin_rash, nodal_skin_eruptions, continuous_sneezing, shivering, chills, joint_pain, stomach_pain, acidity, ulcers_on_tongue, muscle_wasting, vomiting, burning_micturition, spotting_ urination, fatigue, weight_gain, anxiety, cold_hands_and_feets, mood_swings, weight_loss, restlessness, lethargy, patches_in_throat, irregular_sugar_level, cough, high_fever, sunken_eyes, breathlessness, sweating, dehydration, indigestion, headache, yellowish_skin, dark_urine, nausea, loss_of_appetite, pain_behind_the_eyes, back_pain, constipation, abdominal_pain, diarrhoea, mild_fever, yellow_urine, yellowing_of_eyes, acute_liver_failure, fluid_overload, swelling_of_stomach, swelled_lymph_nodes, malaise, blurred_and_distorted_vision, phlegm, throat_irritation, redness_of_eyes, sinus_pressure, runny_nose, congestion, chest_pain, weakness_in_limbs, fast_heart_rate, pain_during_bowel_movements, pain_in_anal_region, bloody_stool, irritation_in_anus, neck_pain, dizziness, cramps, bruising, obesity, swollen_legs, swollen_blood_vessels, puffy_face_and_eyes, enlarged_thyroid, brittle_nails, swollen_extremeties, excessive_hunger, extra_marital_contacts, drying_and_tingling_lips, slurred_speech, knee_pain, hip_joint_pain, muscle_weakness, stiff_neck, swelling_joints, movement_stiffness, spinning_movements, loss_of_balance, unsteadiness, weakness_of_one_body_side, loss_of_smell, bladder_discomfort, foul_smell_of urine, continuous_feel_of_urine, passage_of_gases, internal_itching, toxic_look_(typhos), depression, irritability, muscle_pain, altered_sensorium, red_spots_over_body, belly_pain, abnormal_menstruation, dischromic _patches, watering_from_eyes, increased_appetite, polyuria, family_history, mucoid_sputum, rusty_sputum, lack_of_concentration, visual_disturbances, receiving_blood_transfusion, receiving_unsterile_injections, coma, stomach_bleeding, distention_of_abdomen, history_of_alcohol_consumption, fluid_overload, blood_in_sputum, prominent_veins_on_calf, palpitations, painful_walking, pus_filled_pimples, blackheads, scurring, skin_peeling, silver_like_dusting, small_dents_in_nails, inflammatory_nails, blister, red_sore_around_nose, yellow_crust_ooze, prognosis, 
```
