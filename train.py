import csv,zipfile,io,sys,json,re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
z=zipfile.ZipFile(sys.argv[1])
rows=csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]),encoding="utf8"))
data={r['description'].lower().strip():int(r['fraudulent']) for r in rows if len(r['description'])>100}
a,b,c,d=train_test_split(list(data),list(data.values()),test_size=.2,random_state=42,stratify=list(data.values()))
v=TfidfVectorizer(token_pattern=r'[a-z]{2,}',max_features=18000,min_df=5)
m=LogisticRegression(class_weight='balanced',C=5).fit(v.fit_transform(a),c)
print(classification_report(d,m.predict(v.transform(b))))
json.dump([m.intercept_[0],{k:[round(i,5),round(w,5)] for k,i,w in zip(v.get_feature_names_out(),v.idf_,m.coef_[0])}],open('public/model.json','w'))
