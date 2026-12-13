# TP 02 — Architecture à base de NgModules : SimpleTask en modules — Réponses

> Les messages d'erreur ci-dessous ont été recopiés depuis la sortie de `ng build`. Vérifiez-les et ajustez-les si le texte affiché chez vous diffère légèrement.

---

## 1. Questions rapides des exercices

### Exercice 5.1 — Pourquoi `Header`, `User` et `Tasks` sont-ils dans `imports` et non dans `declarations` à ce stade ?

À ce stade, seul `App` a été converti en `standalone: false`. `Header`, `User` et `Tasks` sont **encore des composants standalone** : ils n'appartiennent à aucun module et gèrent eux-mêmes leurs dépendances. Un composant standalone ne peut pas être **déclaré** dans un module (erreur NG6008), mais il peut être **importé**, comme on importerait un module. `AppModule` les importe donc pour que le template de `App` puisse utiliser `<app-header>`, `<app-user>` et `<app-tasks>`.

### Exercice 5.2 — `Task` utilise le pipe `date` alors que `DatePipe` a été retiré de ses imports. Quel module le fournit maintenant, et pourquoi ?

C'est **`BrowserModule`**, importé dans `AppModule`. Le pipe `date` (`DatePipe`) est déclaré dans `CommonModule`, et `BrowserModule` **ré-exporte** `CommonModule`. En important `BrowserModule`, `AppModule` reçoit donc tout ce qu'exporte `CommonModule` (pipes `date`, `currency`, `uppercase`…). Ces pipes sont alors disponibles dans les templates de tous les composants déclarés dans `AppModule`, dont `Task`.

### Exercice 5.5 — `TasksModule` importe déjà `SharedModule`. Pourquoi `AppModule` doit-il quand même importer `SharedModule` ?

Parce que **`User`**, déclaré dans `AppModule`, utilise `<app-card>` dans `user.html`. Or **les imports ne sont pas transitifs** : en important `TasksModule`, `AppModule` ne reçoit que ce que `TasksModule` **exporte** (`Tasks`), et non ce que `TasksModule` **importe** (`SharedModule`). Pour que `Card` soit visible dans les templates de `AppModule`, celui-ci doit importer `SharedModule` lui-même. Sans cet import, `ng build` produit NG8001 `'app-card' is not a known element` dans `user.html` uniquement (`task.html` continue de fonctionner, car `TasksModule` importe `SharedModule`).

---

## 2. Exercice 5.3 — Les 4 erreurs classiques

| Faute | Message | Explication | Correction |
|---|---|---|---|
| **a** — Retirer `Header` des `declarations` de `AppModule` | `NG8001: 'app-header' is not a known element:` | Un template ne voit que les composants déclarés dans son module ou exportés par un module qu'il importe. `Header` n'étant plus déclaré nulle part, la balise `<app-header>` de `app.html` est inconnue. | Remettre `Header` dans les `declarations` de `AppModule`. |
| **b** — Retirer `FormsModule` des `imports` de `AppModule` | `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'.` | La directive `ngModel` est fournie par `FormsModule`. Sans ce module, Angular prend `ngModel` pour une propriété DOM de `<input>`, qui n'existe pas. | Réimporter `FormsModule` dans les `imports` de `AppModule`. |
| **c** — Supprimer `standalone: false` de `Card` (en le laissant dans `declarations`) | `NG6008: Component Card is standalone, and cannot be declared in an NgModule. Did you mean to import it instead?` | En Angular 22, un composant est standalone par défaut. Un composant standalone n'appartient à aucun module : il s'importe, il ne se déclare pas. | Remettre `standalone: false` dans `Card` (ou le déplacer de `declarations` vers `imports`). |
| **d** — Déclarer `Card` dans `AppModule` **et** dans un `DemoModule` | `NG6007: The Component 'Card' is declared by more than one NgModule.` | Un composant non standalone est déclaré dans **un seul** module. Pour le partager, on le déclare et on l'exporte depuis un module, que les autres modules importent. | Retirer `Card` des `declarations` de `DemoModule` (ici : supprimer le dossier `src/app/demo/`). |

**Remarques complémentaires (erreurs rencontrées pendant le TP) :**

- En commentant par erreur la ligne `import { Header } from './header/header';` au lieu de retirer `Header` des `declarations`, on obtient `TS2552: Cannot find name 'Header'. Did you mean 'Headers'?` puis `NG1010: Value at position 1 in the NgModule.declarations of AppModule is not a reference`. C'est une erreur de **référence TypeScript** (la classe est introuvable), et non de **visibilité** de module comme NG8001.
- À l'inverse de la faute **c**, importer un composant **non** standalone (`imports: [Card]` alors que `Card` a `standalone: false`) produit `NG2011: The component 'Card' appears in 'imports', but is not standalone and cannot be imported directly. It must be imported via an NgModule.`, suivi en cascade de `NG6004` (export impossible) et `NG6002` (« This import contains errors ») dans les modules qui importent `SharedModule`.

---

## 3. Exercice 5.4 — Expérience : retirer `exports: [Card]` du `SharedModule`

- **Code d'erreur :** `NG8001: 'app-card' is not a known element:`
- **Templates qui le déclenchent :** `src/app/user/user.html` et `src/app/tasks/task/task.html`.
- **Explication :** `Card` est déclaré dans `SharedModule` mais n'est plus exporté : il reste **privé** à ce module. Les modules qui importent `SharedModule` ne reçoivent que ce qu'il exporte, c'est-à-dire plus rien, donc `<app-card>` est inconnu dans les templates de `User` et de `Task`.

---

## 4. Exercice 5.6 — Tableau de visibilité

État des modules à la fin de l'exercice 5.5 :

| Module | Déclare | Importe (et ce que ça lui apporte) | Ses templates voient |
|---|---|---|---|
| `AppModule` | App, Header, User | `SharedModule` → Card · `TasksModule` → Tasks | App, Header, User, Card, Tasks |
| `TasksModule` | Tasks, Task, NewTask | `SharedModule` → Card | Tasks, Task, NewTask, Card |
| `SharedModule` | Card | — | Card |

### Tableau complété

| Template de… (module) | `<app-card>` | `<app-task>` | `<app-new-task>` | `<app-tasks>` |
|---|---|---|---|---|
| **App** (AppModule) | Oui | Non | Non | Oui |
| **User** (AppModule) | Oui | Non | Non | Oui |
| **Tasks** (TasksModule) | Oui | Oui | Oui | Oui |
| **Card** (SharedModule) | Oui | Non | Non | Non |

*Remarque : `<app-tasks>` dans `Tasks` et `<app-card>` dans `Card` sont acceptés par le compilateur, car chaque composant est déclaré dans son propre module. À l'exécution, cela provoquerait toutefois une récursion infinie (un composant qui s'affiche lui-même).*

### Justification de chaque « Non »

| Case | Règle |
|---|---|
| App → `<app-task>` | `Task` est déclaré dans `TasksModule`, qui ne l'exporte pas : il reste privé, et `AppModule` ne reçoit que `Tasks`. |
| App → `<app-new-task>` | Même règle : `NewTask` n'est pas exporté par `TasksModule`. |
| User → `<app-task>` | `User` est déclaré dans `AppModule` et voit exactement la même chose que `App` : `Task` n'est pas exporté. |
| User → `<app-new-task>` | Même règle : `NewTask` n'est pas exporté. |
| Card → `<app-task>` | `SharedModule` n'importe aucun module : ses templates ne voient que ce qu'il déclare, c'est-à-dire `Card`. |
| Card → `<app-new-task>` | Même règle : `SharedModule` n'importe pas `TasksModule`. |
| Card → `<app-tasks>` | Même règle. De plus, un module partagé ne doit pas dépendre d'un feature module (c'est le feature module qui dépend de lui). |

### Vérification avec le compilateur

Chaque « Non » a été vérifié en ajoutant la balise à la fin du template concerné, puis en lançant `ng build` :

| Template modifié | Balises ajoutées | Erreurs obtenues |
|---|---|---|
| `app.html` | `<app-task />`, `<app-new-task />` | 2 × `NG8001: 'app-x' is not a known element` |
| `user/user.html` | `<app-task />`, `<app-new-task />` | 2 × `NG8001` |
| `shared/card/card.html` | `<app-task />`, `<app-new-task />`, `<app-tasks />` | 3 × `NG8001` |

Les 7 « Non » ont été confirmés. Aucune prédiction n'a dû être corrigée. Chaque modification a été annulée avec `git checkout .`.

---

## 5. Exercice 5.7 — Cohabitation standalone ↔ NgModule

`Card` a été repassé en standalone, puis déplacé de `declarations` vers `imports` dans `SharedModule` (tout en restant dans `exports`). Aucun autre fichier n'a eu besoin d'être modifié.

**Pourquoi ce mécanisme rend-il possible une migration progressive ?**
Un NgModule peut **importer** un composant standalone et le **ré-exporter**, exactement comme il le faisait avec un composant déclaré. Pour les modules qui l'utilisent, rien ne change. On peut donc migrer un gros projet **composant par composant** : on passe un composant en standalone, on le déplace de `declarations` vers `imports` dans son module, et le reste de l'application continue de compiler et de fonctionner. Standalone et NgModules **cohabitent** : chaque étape peut être testée, commitée et livrée séparément, ce qui limite fortement les risques.

---

## 6. Exercice 5.8 — Comparaison des tailles de bundle

| Projet | `main-*.js` Raw size | `main-*.js` Estimated transfer size |
|---|---|---|
| TP 01 (standalone) | 195,87 kB | 55,16 kB |
| TP 02 (NgModules) | 202,59 kB | 56,48 kB |
| **Écart** | **+6,72 kB (≈ +3,4 %)** | **+1,32 kB (≈ +2,4 %)** |

**Analyse.** L'écart est **faible** : environ 6,7 kB de code brut, et seulement 1,3 kB réellement téléchargés après compression. Ce surplus vient du **mécanisme de démarrage** propre aux NgModules (`platformBrowser().bootstrapModule()` et l'infrastructure de `BrowserModule`, au lieu de `bootstrapApplication()`), ainsi que des métadonnées des trois modules (`AppModule`, `SharedModule`, `TasksModule`).

Le passage aux NgModules **n'a pas changé ce que l'application embarque fonctionnellement** : mêmes composants, même service, même pipe `date`, mêmes directives de formulaire. Les modules sont avant tout une **organisation à la compilation** : ils indiquent au compilateur quels composants chaque template peut utiliser. Le choix entre standalone et NgModules relève donc de l'**architecture et de la maintenabilité**, pas de la performance. Le standalone reste légèrement plus léger, car il n'a pas besoin de ces couches de modules.

---

## 7. Questions de compréhension (section 6)

### 1. Différence entre `declarations`, `imports` et `exports`

- **`declarations`** : ce qui **appartient** au module. Ce sont les composants, directives et pipes **non standalone** que le module « possède ». Chacun ne peut appartenir qu'à un seul module.
- **`imports`** : ce dont **les templates du module ont besoin** et qui vient d'ailleurs, à savoir d'autres modules (`FormsModule`, `SharedModule`…) ou des éléments standalone.
- **`exports`** : ce que le module **rend visible** aux modules qui l'importent. Ce peut être des éléments qu'il déclare ou des modules et éléments qu'il importe (ré-export). Tout ce qui n'est pas exporté reste privé.

En résumé : *declarations* = « ce qui est à moi », *imports* = « ce dont j'ai besoin », *exports* = « ce que je partage ».

### 2. Pourquoi un composant ne peut-il pas être déclaré dans deux modules ? Comment le partager ?

Le module qui déclare un composant définit le **contexte de compilation** de son template, c'est-à-dire la liste des composants, directives et pipes qu'il peut utiliser. Si le composant était déclaré dans deux modules, il aurait deux contextes possibles et le compilateur ne saurait pas lequel appliquer. Angular refuse donc cette ambiguïté (erreur **NG6007**).

Pour partager un composant, on le **déclare dans un seul module**, on l'**exporte**, puis les autres modules **importent ce module**. C'est le rôle du `SharedModule` avec `Card`. Une autre solution est de rendre le composant **standalone** : il peut alors être importé directement partout.

### 3. Pourquoi `BrowserModule` ne doit-il être importé que dans `AppModule` ? Que faut-il importer à la place ?

`BrowserModule` met en place l'infrastructure nécessaire pour faire tourner l'application **dans le navigateur** (rendu DOM, sanitisation, gestion des erreurs, services de plateforme). Cette infrastructure ne doit être initialisée **qu'une seule fois**, au démarrage, par le module racine. L'importer dans un autre module (surtout un module chargé à la demande) provoquerait une erreur indiquant que les providers de `BrowserModule` ont déjà été chargés.

Dans un feature module, on importe à la place **`CommonModule`**, qui fournit uniquement les directives et pipes de base (`date`, `currency`, `NgClass`…). `BrowserModule` le ré-exporte d'ailleurs lui-même.

### 4. Que signifie « les imports ne sont pas transitifs » ? Illustration

Quand un module A importe un module B, A reçoit **uniquement ce que B exporte**, et **pas** ce que B importe lui-même.

Dans SimpleTask :

```
AppModule ──importe──► TasksModule ──importe──► SharedModule (exporte Card)
                         exporte : Tasks
```

- `TasksModule` importe `SharedModule` : ses composants (`Task`) peuvent utiliser `<app-card>`.
- `AppModule` importe `TasksModule`, mais ne reçoit que `Tasks`, **pas** `Card`.
- Comme `User` (déclaré dans `AppModule`) utilise `<app-card>`, `AppModule` doit **importer `SharedModule` lui-même**. Sans cet import, `ng build` échoue avec NG8001 dans `user.html`.

### 5. Pourquoi `TasksModule` n'exporte-t-il pas `Task` et `NewTask` ? Quel bénéfice ?

`Task` et `NewTask` sont des **détails d'implémentation** de la fonctionnalité « tâches » : ils ne sont utilisés qu'à l'intérieur, par le template de `Tasks`. Le reste de l'application n'a besoin que du **point d'entrée** `<app-tasks>`.

Bénéfices en termes d'**encapsulation** :
- le module expose une **API publique minimale** (`Tasks`), ce qui le rend plus simple à utiliser ;
- on peut **modifier, renommer, découper ou supprimer** `Task` et `NewTask` sans risquer de casser d'autres parties de l'application ;
- on **empêche** les autres modules d'utiliser ces composants internes hors de leur contexte ;
- les dépendances entre parties de l'application sont plus claires et plus faciles à maintenir.

### 6. `TasksService` n'apparaît dans aucun `providers`. Comment est-il injectable partout ? Que se passerait-il si on l'ajoutait aux `providers` de `TasksModule` ?

Le décorateur **`@Service()`** équivaut à `@Injectable({ providedIn: 'root' })` : le service est **auto-enregistré dans l'injecteur racine** de l'application. Il existe donc en **une seule instance**, partagée par tous les composants qui l'injectent avec `inject(TasksService)`, quel que soit leur module. Ce mécanisme est aussi *tree-shakable* : si le service n'était utilisé nulle part, il serait retiré du bundle.

L'ajouter aux `providers` de `TasksModule` serait **redondant** :
- comme `TasksModule` est importé directement (chargement immédiat), ses providers sont fusionnés dans l'injecteur racine. On aurait donc toujours une seule instance en pratique, mais déclarée deux fois, et on perdrait l'avantage du *tree-shaking* ;
- si `TasksModule` était un jour **chargé à la demande** (lazy loading), il aurait son propre injecteur et créerait une **seconde instance** du service. On aurait alors deux listes de tâches différentes, et un état incohérent entre les composants.

### 7. L'application du TP 02 est-elle zoneless ? Qu'aurait-il fallu ajouter pour utiliser `zone.js` ?

**Oui**, l'application est **zoneless**. C'est le comportement par défaut d'Angular 22 : `zone.js` n'est ni installé dans les `polyfills`, ni activé dans les providers. La détection des changements repose sur les **signals**, qui préviennent Angular de ce qui doit être mis à jour. C'est pour cela que les signals du TP 01 continuent de fonctionner après le passage aux NgModules.

Pour utiliser `zone.js`, il aurait fallu :
1. installer le paquet : `npm install zone.js` ;
2. l'ajouter dans `angular.json`, cible `build` : `"polyfills": ["zone.js"]` ;
3. ajouter `provideZoneChangeDetection()` dans les `providers` de `AppModule`.

### 8. Deux situations professionnelles avec des NgModules, et une avec du standalone

**Situations où l'on manipule des NgModules :**
1. **Maintenir ou faire évoluer une application existante** écrite avant Angular 14/15. Beaucoup de projets d'entreprise sont encore entièrement organisés en modules (`AppModule`, `SharedModule`, `CoreModule`, feature modules chargés en lazy loading). Il faut savoir les lire, les corriger et les faire évoluer.
2. **Utiliser des bibliothèques tierces** (anciennes bibliothèques de composants UI, modules internes à l'entreprise) qui sont encore distribuées sous forme de NgModules à importer, ou **migrer progressivement** un gros projet vers le standalone en faisant cohabiter les deux approches.

**Situation où l'on choisit le standalone :**
- **Démarrer un nouveau projet** (ou une nouvelle fonctionnalité isolée) avec une version récente d'Angular. Le standalone est l'approche recommandée et générée par défaut par la CLI : moins de code, des dépendances explicites dans chaque composant, un bundle légèrement plus petit et un lazy loading plus simple, directement par composant.

---

## 8. Pour aller plus loin (bonus)

### Bonus 1 — Un `UsersModule`

`User` est désormais déclaré et exporté par un nouveau module `UsersModule` (`src/app/user/users-module.ts`), qui importe `SharedModule` car le template `user.html` utilise `<app-card>`.

```ts
@NgModule({
  declarations: [User],
  imports: [SharedModule],
  exports: [User],
})
export class UsersModule {}
```

`AppModule` ne déclare plus que `App` et `Header`, et importe `BrowserModule`, `UsersModule` et `TasksModule`.

**Observation :** `AppModule` n'a **plus besoin d'importer `SharedModule`**. Au 5.5, il en avait besoin uniquement parce que `User` (alors déclaré dans `AppModule`) utilisait `<app-card>`. Maintenant que `User` appartient à `UsersModule`, qui importe lui-même `SharedModule`, aucun template de `AppModule` n'utilise plus `<app-card>`. Chaque module importe exactement ce dont **ses propres** templates ont besoin.

### Bonus 2 — Un pipe partagé `initials`

Le pipe a été généré avec `ng g p shared/initials --standalone=false --skip-tests`. La CLI a créé `shared/initials-pipe.ts` et l'a **automatiquement déclaré** dans le module le plus proche, `SharedModule` (ligne `UPDATE src/app/shared/shared-module.ts`).

```ts
@Pipe({ name: 'initials', standalone: false })
export class InitialsPipe implements PipeTransform {
  transform(value: string): string {
    return value
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }
}
```

Il a fallu l'ajouter aux `exports` de `SharedModule` pour qu'il soit visible dans `user.html` (`{{ user().name | initials }}`) : `UsersModule` importe `SharedModule` et reçoit donc le pipe. Résultat : « Aïcha Ba » → **AB**, « Mohamed Sidi » → **MS**, « Fatimetou Ahmed » → **FA**, « Cheikh Ould Ali » → **COA**.

Sans l'export, `ng build` échoue avec **NG8004 : No pipe found with name 'initials'** (code spécifique aux pipes, différent de NG8001 qui concerne les balises).

`SharedModule` mélange ainsi les deux mondes :

```ts
@NgModule({
  declarations: [InitialsPipe],   // non standalone : déclaré
  imports: [Card],                // standalone : importé
  exports: [Card, InitialsPipe],  // les deux sont ré-exportés
})
export class SharedModule {}
```

*Remarque : en remplaçant par erreur tout le contenu de `user.css` par le seul style du badge, les règles d'origine (taille des photos, `display: flex` du bouton) ont disparu et la mise en page a été cassée. Il a suffi de remettre les règles d'origine et d'ajouter `.initials` à la fin.*

### Bonus 3 — Mode `zone.js`

Pour passer en mode `zone.js` :

1. `npm install zone.js` ;
2. ajout de `"polyfills": ["zone.js"]` dans `angular.json` (cible `build`, bloc `options`) ;
3. ajout de `provideZoneChangeDetection()` dans les `providers` de `AppModule`.

**Observations :**
- `ng build` produit un fichier supplémentaire **`polyfills-*.js`** d'environ **… kB** *(valeur relevée)* : c'est `zone.js`, chargé avant l'application ;
- dans la console du navigateur, `Zone` renvoie une fonction (alors qu'en zoneless on obtient `ReferenceError: Zone is not defined`) ;
- l'application fonctionne à l'identique : les signals restent compatibles avec `zone.js`.

**Retour en zoneless :** `git checkout .` (restaure `angular.json`, `app-module.ts`, `package.json`, `package-lock.json`) puis `npm prune` (retire `zone.js` de `node_modules`). Le fichier `polyfills-*.js` disparaît du build.

**Conclusion :** en Angular 22, ce sont les **signals** qui pilotent la détection des changements ; `zone.js` (qui intercepte tous les événements du navigateur pour relancer une vérification globale) n'est plus nécessaire, et s'en passer allège le bundle.

### Bonus 4 — Retour au standalone (migration automatique)

Sur une nouvelle branche Git `migration-standalone`, la commande `ng generate @angular/core:standalone` a été lancée en trois passes, avec un `ng build` et un commit après chacune.

| Passe | Ce que fait l'outil | Résultat observé |
|---|---|---|
| **1** — *Convert all components, directives and pipes to standalone* | Supprime les `standalone: false`, ajoute un tableau `imports` dans chaque composant ; les modules importent désormais leurs composants au lieu de les déclarer | Build OK. `App` reste non standalone, car c'est le composant démarré par `AppModule` |
| **2** — *Remove unnecessary NgModule classes* | Supprime `SharedModule`, `UsersModule` et `TasksModule` | **Build en échec** : la migration n'a pas reporté `User` et `Tasks` dans les `imports` de `AppModule` → `NG8001: 'app-user' is not a known element`, `NG8001: 'app-tasks'…`, et par effet de bord `TS2345: Argument of type 'Event' is not assignable to parameter of type 'string'` sur `(select)` (interprété comme l'événement DOM natif `select`). **Correction manuelle** : `imports: [BrowserModule, Header, User, Tasks]` |
| **3** — *Bootstrap the application using standalone APIs* | Supprime `AppModule`, `main.ts` passe à `bootstrapApplication(App, { providers: [...] })` | Build OK, plus aucun fichier `*-module.ts` |

**Comparaison avec le code du TP 01 :** le résultat est fonctionnellement identique, mais le code généré est moins propre :

```ts
// main.ts généré par la migration
import { platformBrowser, BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { provideBrowserGlobalErrorListeners, importProvidersFrom } from '@angular/core';
import { App } from './app/app';

bootstrapApplication(App, {
  providers: [importProvidersFrom(BrowserModule), provideBrowserGlobalErrorListeners()],
}).catch((err) => console.error(err));
```

- `platformBrowser` est importé mais plus utilisé (import mort) ;
- `importProvidersFrom(BrowserModule)` est inutile : `bootstrapApplication` met déjà en place l'infrastructure du navigateur ;
- les providers sont écrits directement dans `main.ts`, sans recréer de fichier `app.config.ts`.

Un nettoyage manuel a permis de retrouver la structure du TP 01 (`app.config.ts` + `bootstrapApplication(App, appConfig)`).

**Tailles de bundle (`main-*.js`) :**

| Version | Raw size | Estimated transfer size |
|---|---|---|
| TP 01 (standalone écrit à la main) | 195,87 kB | 55,16 kB |
| TP 02 (NgModules, avant bonus) | 202,59 kB | 56,48 kB |
| Après la migration automatique (passe 3) | 200,74 kB | 56,29 kB |
| Après nettoyage manuel | … kB | … kB |

*(Compléter la dernière ligne. Si la taille redescend vers ~196 kB, cela montre que `importProvidersFrom(BrowserModule)` embarquait plusieurs kilo-octets inutiles. La petite différence restante avec le TP 01 vient du pipe `initials` ajouté au bonus 2.)*

**Conclusion :** la migration automatique fait l'essentiel du travail et son découpage en trois passes permet de vérifier et de commiter chaque étape. Mais, comme l'indique l'outil lui-même (« Please verify manually that your application builds and behaves as expected »), elle ne dispense pas d'une **vérification manuelle** : `ng build`, test de l'application et relecture du code généré après chaque passe.
