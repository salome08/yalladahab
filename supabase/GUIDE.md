# Activer l'espace hôtes (Supabase)

Supabase héberge la base de données du site : les comptes des hôtes, leurs annonces, leurs photos, l'agenda et les bannières. Le plan gratuit suffit pour démarrer.

Tant que ces étapes ne sont pas faites, le site continue de fonctionner avec les fichiers de `assets/data/`.

## 1. Créer le projet

1. Crée un compte sur [supabase.com](https://supabase.com) (gratuit).
2. **New project** : nom `yalla-dahab`, région **Central EU (Frankfurt)** (la plus proche de l'Égypte), choisis un mot de passe et garde-le.
3. Attends une minute que le projet soit prêt.

## 2. Créer les tables

1. Menu de gauche : **SQL Editor** → **New query**.
2. Copie tout le contenu du fichier `supabase/schema.sql`, colle-le, puis clique sur **Run**.
3. Le message « Success. No rows returned » veut dire que tout est en place.

## 3. Régler les liens de connexion

Les hôtes se connectent avec un lien reçu par email. Supabase doit savoir vers quelle page les renvoyer.

1. **Authentication** → **URL Configuration**.
2. **Site URL** : `https://yalladahab.com/`
3. **Redirect URLs** → **Add URL** : `https://yalladahab.com/account.html` (et, pour l'ancienne adresse, `https://salome08.github.io/yalladahab/account.html`)

## 4. Brancher le site

1. **Project Settings** → **API** (ou **Data API**).
2. Copie le **Project URL** et la clé **anon public**.
3. Colle-les dans `assets/js/config.js` :

```js
  supabaseUrl: "https://xxxxxxxx.supabase.co",
  supabaseAnonKey: "eyJhbGciOi..."
```

La clé « anon public » est faite pour être visible sur le site : les règles de sécurité de la base décident qui peut lire et modifier quoi. Ne copie jamais la clé **service_role**.

## 5. Devenir admin et retrouver tes annonces

1. Sur le site, clique sur **Mon espace**, entre ton email et ouvre le lien reçu.
2. Retourne dans **SQL Editor** → **New query**, colle le contenu de `supabase/admin-et-annonces-dar-bahr.sql`.
3. Remplace `ton-email@exemple.com` par ton adresse (deux endroits), puis **Run**.
4. Recharge **Mon espace** : le bouton **Espace admin** apparaît, avec tes deux annonces Dar Bahr.

## 6. Recevoir un email à chaque nouvelle annonce

Quand un hôte envoie une annonce, tu reçois un email ; quand tu la valides ou la refuses, l'hôte reçoit un email. Les emails partent de hello@yalladahab.com grâce à Resend.

1. **Créer la fonction** : Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**. Nom : `notify-listing`. Remplace tout le code par le contenu de `supabase/functions/notify-listing/index.ts`, puis **Deploy function**. Dans l'onglet **Details** de la fonction, désactive **Enforce JWT Verification** (la fonction vérifie elle-même que l'appel vient de la base) et enregistre.
2. **Donner la clé Resend** : sur resend.com → **API Keys** → **Create API Key** (nom `supabase-notify`, permission **Sending access**) → copie la clé. Dans Supabase → **Edge Functions** → **Secrets** → nom `RESEND_API_KEY`, valeur la clé → **Save**.
3. **Brancher la base** : **SQL Editor** → **New query**, colle le contenu de `supabase/notifications.sql` → **Run**.

## 8. Import rapide depuis Airbnb

Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**, nom `import-airbnb`, colle le contenu de `supabase/functions/import-airbnb/index.ts`, **Deploy function**, puis dans **Details** désactive **Enforce JWT Verification** (la fonction vérifie elle-même que l'hôte est connecté). Aucun secret à ajouter.

## 9. Page de partage créée tout de suite pour chaque annonce

Sans ça, le lien `yalladahab.com/stay/<nom>` d'une nouvelle annonce peut rester « Page not found » plusieurs heures (GitHub lance l'action « Pages de partage » quand il veut). La fonction `share-pages` (déjà déployée) la lance dès qu'une annonce publiée change.

1. **Créer le jeton GitHub** : github.com → photo de profil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**. Nom `yalla-dahab-share-pages`, expiration **No expiration** (ou 1 an), **Only select repositories** → `yalladahab`, puis **Permissions** → **Actions** → **Read and write**. **Generate token** et copie-le.
2. **Le donner à Supabase** : **Edge Functions** → **Secrets** → nom `GH_DISPATCH_TOKEN`, valeur le jeton → **Save**.
3. **Brancher la base** : **SQL Editor** → **New query**, colle le contenu de `supabase/share-pages.sql` → **Run**.

## 12. Calendrier Airbnb

1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**, nom `sync-calendars`, colle `supabase/functions/sync-calendars/index.ts`, **Deploy function**, puis désactive **Enforce JWT Verification** dans **Details**.
2. **SQL Editor** → **New query**, colle `supabase/calendar.sql` → **Run** (tables `listing_calendars` et `listing_busy`, lecture des calendriers toutes les heures avec pg_cron).
3. Chaque hôte colle le lien « Exporter le calendrier » d'Airbnb dans son annonce.

## Bon à savoir

- **Emails de connexion** : Supabase envoie gratuitement quelques emails par heure seulement. C'est suffisant au lancement ; avec plus d'hôtes, il faudra brancher un service d'email (par exemple Resend, gratuit jusqu'à 3 000 emails par mois).
- **Mise en veille** : un projet gratuit sans aucune visite pendant 7 jours est mis en pause. Il se relance en un clic depuis le tableau de bord.
- **Sauvegardes** : le plan gratuit n'a pas de sauvegarde automatique téléchargeable. Pense à exporter les annonces de temps en temps (**Table Editor** → `listings` → **Export to CSV**).
