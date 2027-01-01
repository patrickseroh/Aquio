# Notebook

Training and evaluation code for the two models in this project. Model 1 (photo classification) is used by the website; Model 2 (potability prediction) is an experiment and is not connected to it.

| Notebook | What it does |
|---|---|
| `pipeline.ipynb` | Merges the raw datasets, trains **Model 1 v1** (frozen MobileNetV2 + logistic regression, the baseline) and **Model 2** (potability risk, Random Forest). |
| `prep_data.ipynb` | Crops the Roboflow "water quality" photos into tight Clean/Cloudy crops (the extra data added in v3). The padded-crop version used from v4 onward is described in the report. |
| `model1_v2.ipynb` | Final **Model 1** training (v2 to v6): leak-free split, fine-tuning MobileNetV2, evaluation, scoring on our own photos. The version in this repo is the v6 run. |

## Data

The photos and tables are not in the repo (size and dataset licenses).

1. Download the datasets: https://drive.google.com/drive/folders/1hPuhiOkjPaorl-10XZH2yxdbd9gcR_NO?usp=drive_link
2. Rename the folder to `data` and put it in this folder (`notebook/data`).
3. The extra training photos (`own/extra_cloudy`) and the 16 + 5 test photos (`own/test`, `own/test2`) were collected from internet searches and are not included. Without them the scoring cells will not run, but the rest of the notebooks will.

Sources and licenses:
- Roboflow turbidity (dataregenerator/turbidity v4, CC BY 4.0): https://universe.roboflow.com/dataregenerator/turbidity/dataset/4
- Roboflow water quality, Clear / Foam / Turbid classes
- Roboflow water quality, Potable / Not potable (CC BY 4.0)
- Mendeley polluted-water images
- Kaggle water potability table (Model 2)

## Order of use

1. `pipeline.ipynb`: data merge, Model 1 v1 baseline, Model 2 (writes `../model/model1_head.joblib` and `../model/model2_risk.joblib`).
2. `prep_data.ipynb`: only needed to rebuild the extra Roboflow crops. Set `SRC` to your local dataset folder first.
3. `model1_v2.ipynb`: trains Model 1 and saves `../model/model1_v6.pt` and `results/v6/`. Training takes about an hour on a laptop. **Run All overwrites the saved model and results**, so change the version name in the first and last cells before re-running.

## Results

PENTING!! -> NOTE: - Model 1 v1 results vary slightly between runs (75.7% to 76.0% test accuracy) because of random augmentation; the numbers in the report come from the saved run in `results/`.
Model 1 versions. "Own photos" is our 16-photo test set from the internet (10 clear, 6 muddy), never used in training.

| Version | Change | Test accuracy | Own photos | Muddy called Clean |
|---|---|---|---|---|
| v1 | Frozen MobileNetV2 + logistic regression | 75.7% | 6/16 | 2 |
| v2 | Fine-tuning, duplicate grouping, balanced split | 97.3% | 7/16 | 3 |
| v3 | + 533 Roboflow crops | 96.6% | 10/16 | 6 |
| v4 | + padding and whole images | 95.1% | 11/16 | 5 |
| v5 | Same data as v4, 20 epochs | 95.1% | 11/16 | 5 |
| v6 | + 28 muddy-water photos (repeated 6x) | 96.3% | 13/16 | 3 |

Final Model 1 (v6) is in `results/v6/`. The v1 baseline and Model 2 files are in `results/` (`model1_*`, `model2_*`). Model 2: 54.7% with 3 features, 65.1% with all 9 (majority-class baseline 61.0%).

Caveats:
- A simple classifier can guess a photo's source dataset with 100% accuracy, so the test-split accuracy mostly measures recognizing the dataset. We chose v6 by the own-photo score instead.
- The own-photo set has only 16 photos, so one photo moves the score by about 6 points.
- Labels are visual, not lab-tested. The output is a visual condition, not drinkability.
- Model 2 is an experiment on a weak dataset and is not connected to the website.

<details>
<summary>Expected output of the first cells of <code>pipeline.ipynb</code> (sanity check)</summary>

First cell:
```
== roboflow_quality ==
train {'Clear': 25, 'Foam': 354, 'Highly_Turbid': 90, 'Medium_Turbid': 148, 'Unlabeled': 8}
valid {'Clear': 4, 'Foam': 88, 'Highly_Turbid': 27, 'Medium_Turbid': 40, 'Unlabeled': 2}
test {'Clear': 1, 'Foam': 263, 'Highly_Turbid': 17, 'Medium_Turbid': 96, 'Unlabeled': 1}

== roboflow_turbidity ==
nc: 2, names: ['clean', 'turbid'], boxes per class id: {'1': 2194, '0': 374}

== mendeley_polluted ==
clean 300, images 1236, masks 1236
```
Second cell (original v1 split):
```
train {'Clean': 593, 'Cloudy': 2124, 'Foam': 354, 'Polluted': 984}
valid {'Clean': 111, 'Cloudy': 485, 'Foam': 351, 'Polluted': 252}
```
</details>