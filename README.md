# OfferShield AI
Use Node 24. Run npm ci, then npm run dev. Run npm run build for a static dist folder to serve at the domain root over HTTPS or localhost. No API keys required. PDF.js and Tesseract run locally. Report summaries including matched phrases persist in localStorage until cleared or displaced by newer reports.

## Experimental model
The browser uses public/model.json. To reproduce, install Python scikit-learn and run python train.py path/to/dataset.zip using https://www.kaggle.com/datasets/shivamb/real-or-fake-fake-jobposting-prediction . The model uses description-only TF-IDF and logistic regression. With exact lowercased description duplicates removed, the random holdout had 122 fraudulent descriptions out of 2,901. Fraud precision was 51% and recall 66%. Related ads may cross splits. These figures exclude the browser length gate, rules and scoring. No validation on private letters or screenshots. Check licensing and independently evaluate before public deployment.
