import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
import pickle

# 1. Veri Setini Yükle
df = pd.read_csv('diabetes.csv')

# 2. Mantıksız Sıfır Değerlerini Temizle
cols_to_fix = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
for col in cols_to_fix:
    df[col] = df[col].replace(0, np.nan)
    df[col] = df[col].fillna(df[col].median())

# 3. Girdi ve Çıktıları Ayır
X = df.drop(columns=['Outcome'])
y = df['Outcome']

# 4. Veriyi Eğitme ve Test Olarak Ayır
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# 5. Verileri Standartlaştır
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# 6. Modeli Eğit
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train_scaled, y_train)

print(f"Model Basarıyla Egitildi! Test Dogrulugu: %{model.score(X_test_scaled, y_test)*100:.2f}")

# 7. Modeli ve Ölçekleyiciyi Kaydet
with open('diabetes_model.pkl', 'wb') as f:
    pickle.dump(model, f)

with open('scaler.pkl', 'wb') as f:
    pickle.dump(scaler, f)