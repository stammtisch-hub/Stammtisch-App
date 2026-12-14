# Stammtisch-App

Download-Seite und Online-App der Stammtisch-App.

- `index.html`: die Download-Seite (GitHub Pages)
- `app/index.html`: die Online-App. Mitglieder öffnen sie mit ihrem persönlichen Code, der Kassier meldet sich mit E-Mail und Passwort an. Die Daten liegen in einer Datenbank bei Supabase (EU), nicht in diesem Repository.
- `app/manifest.webmanifest` und `app/icon-*.png`: Symbol (blaues Angler-Logo) für „Zum Startbildschirm hinzufügen“
- `downloads/Stammtisch-Startknopf-Android.apk`: Startknopf für Android. Öffnet die Online-App mit der Marke `?via=knopf`. Die App ist nur über den Startknopf (oder die installierte Verknüpfung) zugänglich, der Kassier meldet sich überall an
- `downloads/Stammtisch-App-Android.apk`: Android-App ohne Internet
- `downloads/Stammtisch-App-PC.html`: Datei für den PC-Browser ohne Internet

In diesem Repository liegen keine Mitgliederdaten. Bitte nie Datensicherungen, Mitgliederlisten oder Kassaberichte hochladen. Der Schlüssel in `app/index.html` (`sb_publishable_...`) ist ein öffentlicher Schlüssel und darf hier stehen. Den geheimen Schlüssel (`secret` oder `service_role`) niemals hochladen.
