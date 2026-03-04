# -*- coding: utf-8 -*-
"""
Script de génération de documentation Word détaillée
Sports Event Manager - Documentation Complète
"""

import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT

def create_document():
    doc = Document()
    
    # Configuration des marges
    sections = doc.sections
    for section in sections:
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)
    
    return doc

def add_title_page(doc):
    """Page de titre"""
    # Espacement initial
    for _ in range(5):
        doc.add_paragraph()
    
    # Titre principal
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run("SPORTS EVENT MANAGER")
    run.font.size = Pt(36)
    run.font.bold = True
    run.font.color.rgb = RGBColor(37, 99, 235)  # #2563EB
    
    # Sous-titre
    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run("Documentation Technique Complète")
    run.font.size = Pt(18)
    run.font.italic = True
    
    doc.add_paragraph()
    
    # Informations
    info = doc.add_paragraph()
    info.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = info.add_run("Spécifications Fonctionnelles • Spécifications Techniques • Conception")
    run.font.size = Pt(12)
    
    for _ in range(10):
        doc.add_paragraph()
    
    # Date
    date_para = doc.add_paragraph()
    date_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = date_para.add_run("Version 1.0 - Février 2026")
    run.font.size = Pt(11)
    
    doc.add_page_break()

def add_toc(doc):
    """Table des matières"""
    heading = doc.add_heading("Table des Matières", level=1)
    
    toc_items = [
        ("1. Introduction", 1),
        ("2. Spécifications Fonctionnelles", 1),
        ("   2.1 Gestion des Utilisateurs", 2),
        ("   2.2 Gestion des Tournois", 2),
        ("   2.3 Gestion des Équipes", 2),
        ("   2.4 Gestion des Matchs", 2),
        ("3. Spécifications Techniques", 1),
        ("   3.1 Architecture Système", 2),
        ("   3.2 Backend (Node.js)", 2),
        ("   3.3 Frontend (Flutter)", 2),
        ("   3.4 Base de Données", 2),
        ("4. Document de Conception", 1),
        ("   4.1 Modèle de Données", 2),
        ("   4.2 Flux Applicatifs", 2),
        ("   4.3 Design UI/UX", 2),
        ("5. Guide d'Installation", 1),
        ("6. Documentation API", 1),
    ]
    
    for item, level in toc_items:
        p = doc.add_paragraph()
        run = p.add_run(item)
        if level == 1:
            run.font.bold = True
        run.font.size = Pt(11)
    
    doc.add_page_break()

def add_introduction(doc):
    """Section Introduction"""
    doc.add_heading("1. Introduction", level=1)
    
    doc.add_heading("1.1 Présentation du Projet", level=2)
    p = doc.add_paragraph()
    p.add_run("Sports Event Manager").bold = True
    p.add_run(" est une plateforme complète de gestion d'événements sportifs. Elle permet aux organisations sportives de gérer l'intégralité du cycle de vie de leurs compétitions, depuis l'inscription des équipes jusqu'à la publication des résultats finaux.")
    
    doc.add_heading("1.2 Objectifs", level=2)
    objectives = [
        "Simplifier la création et la gestion de tournois sportifs",
        "Automatiser la génération des tableaux et des classements",
        "Offrir une expérience utilisateur fluide sur mobile et web",
        "Permettre le suivi en temps réel des matchs et des scores",
        "Faciliter l'exportation des données et des statistiques"
    ]
    for obj in objectives:
        doc.add_paragraph(obj, style='List Bullet')
    
    doc.add_heading("1.3 Périmètre", level=2)
    p = doc.add_paragraph()
    p.add_run("Ce document couvre l'ensemble des aspects techniques et fonctionnels de l'application, incluant les spécifications détaillées, l'architecture technique, et les guides d'installation.")
    
    doc.add_page_break()

def add_functional_specs(doc):
    """Spécifications Fonctionnelles"""
    doc.add_heading("2. Spécifications Fonctionnelles", level=1)
    
    # 2.1 Gestion des Utilisateurs
    doc.add_heading("2.1 Gestion des Utilisateurs", level=2)
    
    doc.add_heading("2.1.1 Inscription et Authentification", level=3)
    features = [
        "Inscription par email et mot de passe",
        "Validation de l'adresse email",
        "Connexion sécurisée via JWT",
        "Récupération de mot de passe oublié",
        "Déconnexion et invalidation du token"
    ]
    for f in features:
        doc.add_paragraph(f, style='List Bullet')
    
    doc.add_heading("2.1.2 Profil Utilisateur", level=3)
    features = [
        "Modification des informations personnelles (nom, prénom)",
        "Upload et modification de l'avatar",
        "Historique des participations aux tournois",
        "Statistiques personnelles"
    ]
    for f in features:
        doc.add_paragraph(f, style='List Bullet')
    
    doc.add_heading("2.1.3 Rôles et Permissions", level=3)
    
    # Tableau des rôles
    table = doc.add_table(rows=4, cols=3)
    table.style = 'Table Grid'
    
    # En-têtes
    headers = table.rows[0].cells
    headers[0].text = "Rôle"
    headers[1].text = "Description"
    headers[2].text = "Permissions"
    for cell in headers:
        cell.paragraphs[0].runs[0].font.bold = True
    
    # Données
    roles = [
        ("Admin", "Administrateur système", "Accès total, gestion des utilisateurs"),
        ("Organisateur", "Créateur de tournois", "Création/gestion de tournois, saisie des scores"),
        ("Participant", "Joueur/Capitaine", "Création d'équipe, inscription aux tournois")
    ]
    for i, (role, desc, perms) in enumerate(roles, 1):
        table.rows[i].cells[0].text = role
        table.rows[i].cells[1].text = desc
        table.rows[i].cells[2].text = perms
    
    doc.add_paragraph()  # Espacement
    
    # 2.2 Gestion des Tournois
    doc.add_heading("2.2 Gestion des Tournois", level=2)
    
    doc.add_heading("2.2.1 Création de Tournoi", level=3)
    p = doc.add_paragraph()
    p.add_run("L'organisateur peut créer un tournoi en spécifiant :")
    
    fields = [
        "Nom du tournoi",
        "Sport concerné (Football, Basketball, Volleyball, etc.)",
        "Format du tournoi (voir section 2.2.2)",
        "Dates de début et de fin",
        "Nombre maximum d'équipes",
        "Lieu de l'événement",
        "Description et règlement"
    ]
    for f in fields:
        doc.add_paragraph(f, style='List Bullet')
    
    doc.add_heading("2.2.2 Formats de Tournoi Supportés", level=3)
    
    table = doc.add_table(rows=5, cols=2)
    table.style = 'Table Grid'
    
    formats = [
        ("Format", "Description"),
        ("Élimination Directe", "Arbre classique avec élimination à chaque match perdu"),
        ("Championnat (Round Robin)", "Chaque équipe affronte toutes les autres, classement par points"),
        ("Poules + Phase Finale", "Phase de groupes suivie d'un arbre éliminatoire"),
        ("Système Suisse", "Appariements basés sur les performances, sans élimination")
    ]
    for i, (fmt, desc) in enumerate(formats):
        table.rows[i].cells[0].text = fmt
        table.rows[i].cells[1].text = desc
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    # 2.3 Gestion des Équipes
    doc.add_heading("2.3 Gestion des Équipes", level=2)
    
    features = [
        "Création d'une équipe avec nom et logo",
        "Désignation d'un capitaine (créateur par défaut)",
        "Invitation et ajout de membres à l'équipe",
        "Gestion des demandes d'adhésion",
        "Retrait de membres par le capitaine",
        "Historique et statistiques de l'équipe"
    ]
    for f in features:
        doc.add_paragraph(f, style='List Bullet')
    
    # 2.4 Gestion des Matchs
    doc.add_heading("2.4 Gestion des Matchs et Résultats", level=2)
    
    doc.add_heading("2.4.1 Planification des Matchs", level=3)
    features = [
        "Génération automatique du calendrier selon le format",
        "Attribution des horaires et des terrains",
        "Notification des équipes concernées"
    ]
    for f in features:
        doc.add_paragraph(f, style='List Bullet')
    
    doc.add_heading("2.4.2 Saisie des Résultats", level=3)
    features = [
        "Mise à jour du score en temps réel",
        "Enregistrement des événements (buts, cartons, remplacements)",
        "Validation et finalisation du match",
        "Mise à jour automatique des classements"
    ]
    for f in features:
        doc.add_paragraph(f, style='List Bullet')
    
    doc.add_page_break()

def add_technical_specs(doc, script_dir):
    """Spécifications Techniques"""
    doc.add_heading("3. Spécifications Techniques", level=1)
    
    # 3.1 Architecture
    doc.add_heading("3.1 Architecture Système", level=2)
    
    p = doc.add_paragraph()
    p.add_run("L'application suit une architecture ").font.size = Pt(11)
    p.add_run("Client-Serveur").bold = True
    p.add_run(" moderne avec séparation claire des responsabilités.")
    
    # Diagramme d'architecture
    arch_img = os.path.join(script_dir, "architecture_diagram.png")
    if os.path.exists(arch_img):
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        doc.add_picture(arch_img, width=Inches(5.5))
        caption = doc.add_paragraph("Figure 1 : Diagramme d'Architecture Système")
        caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption.runs[0].font.italic = True
        caption.runs[0].font.size = Pt(10)
    
    doc.add_paragraph()
    
    # Composants
    doc.add_heading("Composants Principaux", level=3)
    
    table = doc.add_table(rows=5, cols=3)
    table.style = 'Table Grid'
    
    components = [
        ("Composant", "Technologie", "Rôle"),
        ("Frontend", "Flutter (Dart)", "Interface utilisateur multiplateforme"),
        ("Backend", "Node.js + Express", "API REST et logique métier"),
        ("Base de données", "MongoDB", "Stockage persistant des données"),
        ("Services Cloud", "Firebase", "Authentification et notifications push")
    ]
    for i, (comp, tech, role) in enumerate(components):
        table.rows[i].cells[0].text = comp
        table.rows[i].cells[1].text = tech
        table.rows[i].cells[2].text = role
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    # 3.2 Backend
    doc.add_heading("3.2 Backend (Node.js)", level=2)
    
    doc.add_heading("3.2.1 Stack Technologique", level=3)
    
    table = doc.add_table(rows=7, cols=2)
    table.style = 'Table Grid'
    
    stack = [
        ("Technologie", "Usage"),
        ("Node.js v18+", "Environnement d'exécution JavaScript"),
        ("Express.js", "Framework web pour création d'API REST"),
        ("Mongoose", "ODM pour modélisation MongoDB"),
        ("JWT", "Authentification par tokens"),
        ("bcrypt", "Hashage sécurisé des mots de passe"),
        ("express-validator", "Validation des entrées utilisateur")
    ]
    for i, (tech, usage) in enumerate(stack):
        table.rows[i].cells[0].text = tech
        table.rows[i].cells[1].text = usage
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    doc.add_heading("3.2.2 Structure du Projet", level=3)
    
    structure = """backend/
├── src/
│   ├── config/          # Configuration (DB, variables d'env)
│   ├── middleware/      # Middlewares (Auth, Validation)
│   ├── models/          # Schémas Mongoose
│   ├── routes/          # Définitions des routes API
│   ├── controllers/     # Logique de traitement des requêtes
│   ├── services/        # Logique métier réutilisable
│   └── app.js           # Point d'entrée de l'application
├── tests/               # Tests unitaires et d'intégration
├── .env                 # Variables d'environnement
└── package.json         # Dépendances Node.js"""
    
    p = doc.add_paragraph()
    run = p.add_run(structure)
    run.font.name = 'Courier New'
    run.font.size = Pt(9)
    
    doc.add_paragraph()
    
    # 3.3 Frontend
    doc.add_heading("3.3 Frontend (Flutter)", level=2)
    
    doc.add_heading("3.3.1 Architecture Clean", level=3)
    p = doc.add_paragraph()
    p.add_run("L'application Flutter suit les principes de la Clean Architecture avec trois couches distinctes :")
    
    layers = [
        ("Presentation", "Widgets, Pages et BLoCs pour l'interface utilisateur"),
        ("Domain", "Entités métier et interfaces de repositories"),
        ("Data", "Implémentation des repositories, sources de données API/Local")
    ]
    for layer, desc in layers:
        p = doc.add_paragraph(style='List Bullet')
        run = p.add_run(layer + " : ")
        run.bold = True
        p.add_run(desc)
    
    doc.add_heading("3.3.2 Gestion d'État", level=3)
    p = doc.add_paragraph()
    p.add_run("Le pattern ").font.size = Pt(11)
    run = p.add_run("BLoC (Business Logic Component)")
    run.bold = True
    p.add_run(" est utilisé pour une gestion d'état prédictible et testable. Chaque fonctionnalité dispose de son propre BLoC qui gère les événements et émet les états correspondants.")
    
    doc.add_heading("3.3.3 Dépendances Principales", level=3)
    
    table = doc.add_table(rows=7, cols=2)
    table.style = 'Table Grid'
    
    deps = [
        ("Package", "Usage"),
        ("flutter_bloc", "Gestion d'état réactive"),
        ("dio", "Client HTTP avec intercepteurs"),
        ("go_router", "Navigation déclarative"),
        ("get_it", "Injection de dépendances"),
        ("freezed", "Modèles immutables"),
        ("firebase_auth", "Authentification Firebase")
    ]
    for i, (pkg, usage) in enumerate(deps):
        table.rows[i].cells[0].text = pkg
        table.rows[i].cells[1].text = usage
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    # 3.4 Base de données
    doc.add_heading("3.4 Base de Données (MongoDB)", level=2)
    
    p = doc.add_paragraph()
    p.add_run("MongoDB a été choisi pour sa flexibilité de schéma et sa scalabilité horizontale. Les données sont organisées en collections documentaires.")
    
    doc.add_page_break()

def add_design_document(doc, script_dir):
    """Document de Conception"""
    doc.add_heading("4. Document de Conception", level=1)
    
    # 4.1 Modèle de données
    doc.add_heading("4.1 Modèle de Données", level=2)
    
    p = doc.add_paragraph()
    p.add_run("Le schéma de base de données est composé de quatre entités principales interconnectées.")
    
    # Diagramme ERD
    db_img = os.path.join(script_dir, "database_schema.png")
    if os.path.exists(db_img):
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        doc.add_picture(db_img, width=Inches(5))
        caption = doc.add_paragraph("Figure 2 : Diagramme Entité-Relation (ERD)")
        caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption.runs[0].font.italic = True
        caption.runs[0].font.size = Pt(10)
    
    doc.add_paragraph()
    
    # Détail des entités
    doc.add_heading("4.1.1 Entité USER", level=3)
    
    table = doc.add_table(rows=6, cols=3)
    table.style = 'Table Grid'
    
    fields = [
        ("Champ", "Type", "Description"),
        ("_id", "ObjectId", "Identifiant unique auto-généré"),
        ("email", "String", "Adresse email (unique)"),
        ("passwordHash", "String", "Mot de passe hashé (bcrypt)"),
        ("role", "Enum", "admin | organisateur | participant"),
        ("profile", "Object", "Nom, prénom, avatar URL")
    ]
    for i, (field, type_, desc) in enumerate(fields):
        table.rows[i].cells[0].text = field
        table.rows[i].cells[1].text = type_
        table.rows[i].cells[2].text = desc
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    doc.add_heading("4.1.2 Entité TOURNAMENT", level=3)
    
    table = doc.add_table(rows=8, cols=3)
    table.style = 'Table Grid'
    
    fields = [
        ("Champ", "Type", "Description"),
        ("_id", "ObjectId", "Identifiant unique"),
        ("name", "String", "Nom du tournoi"),
        ("sport", "String", "Type de sport"),
        ("format", "Enum", "elimination | roundRobin | groups"),
        ("status", "Enum", "draft | open | inProgress | completed"),
        ("organizerId", "ObjectId", "Référence vers USER organisateur"),
        ("teams", "Array<ObjectId>", "Liste des équipes inscrites")
    ]
    for i, (field, type_, desc) in enumerate(fields):
        table.rows[i].cells[0].text = field
        table.rows[i].cells[1].text = type_
        table.rows[i].cells[2].text = desc
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    # 4.2 Flux Applicatifs
    doc.add_heading("4.2 Flux Applicatifs", level=2)
    
    doc.add_heading("4.2.1 Flux d'Inscription à un Tournoi", level=3)
    
    # Diagramme de séquence
    flow_img = os.path.join(script_dir, "flow_diagram.png")
    if os.path.exists(flow_img):
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        doc.add_picture(flow_img, width=Inches(5.5))
        caption = doc.add_paragraph("Figure 3 : Diagramme de Séquence - Inscription au Tournoi")
        caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption.runs[0].font.italic = True
        caption.runs[0].font.size = Pt(10)
    
    doc.add_paragraph()
    
    p = doc.add_paragraph()
    p.add_run("Étapes détaillées :")
    
    steps = [
        "L'utilisateur clique sur 'S'inscrire' dans l'application",
        "L'application envoie une requête POST avec le token JWT",
        "L'API valide le token et vérifie les permissions",
        "L'API vérifie que le tournoi accepte les inscriptions",
        "L'équipe est ajoutée à la liste des participants",
        "Une confirmation est renvoyée à l'utilisateur"
    ]
    for i, step in enumerate(steps, 1):
        doc.add_paragraph(f"{i}. {step}")
    
    # 4.3 Design UI/UX
    doc.add_heading("4.3 Design UI/UX", level=2)
    
    doc.add_heading("4.3.1 Principes de Design", level=3)
    
    principles = [
        ("Material Design 3", "Utilisation du système de design moderne de Google"),
        ("Mobile-First", "Conception prioritaire pour les écrans mobiles"),
        ("Mode Sombre", "Support natif du thème sombre pour le confort visuel"),
        ("Accessibilité", "Respect des standards WCAG pour l'accessibilité")
    ]
    for principle, desc in principles:
        p = doc.add_paragraph(style='List Bullet')
        run = p.add_run(principle + " : ")
        run.bold = True
        p.add_run(desc)
    
    doc.add_heading("4.3.2 Palette de Couleurs", level=3)
    
    table = doc.add_table(rows=5, cols=3)
    table.style = 'Table Grid'
    
    colors = [
        ("Nom", "Code Hex", "Usage"),
        ("Primary Blue", "#2563EB", "Actions principales, liens, highlights"),
        ("Success Green", "#10B981", "Validations, succès, scores positifs"),
        ("Warning Orange", "#F59E0B", "Alertes, matchs en cours"),
        ("Error Red", "#EF4444", "Erreurs, suppressions, défaites")
    ]
    for i, (name, code, usage) in enumerate(colors):
        table.rows[i].cells[0].text = name
        table.rows[i].cells[1].text = code
        table.rows[i].cells[2].text = usage
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    doc.add_heading("4.3.3 Responsive Design", level=3)
    
    table = doc.add_table(rows=4, cols=3)
    table.style = 'Table Grid'
    
    breakpoints = [
        ("Taille", "Largeur", "Layout"),
        ("Mobile", "< 650px", "Colonne unique, Bottom Navigation"),
        ("Tablette", "650px - 1100px", "2 colonnes, Navigation Rail"),
        ("Desktop", "> 1100px", "Multi-colonnes, Sidebar Navigation")
    ]
    for i, (size, width, layout) in enumerate(breakpoints):
        table.rows[i].cells[0].text = size
        table.rows[i].cells[1].text = width
        table.rows[i].cells[2].text = layout
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_page_break()

def add_installation_guide(doc):
    """Guide d'Installation"""
    doc.add_heading("5. Guide d'Installation", level=1)
    
    doc.add_heading("5.1 Prérequis", level=2)
    
    prereqs = [
        "Node.js version 18.0.0 ou supérieure",
        "MongoDB (installation locale ou compte MongoDB Atlas)",
        "Flutter SDK version 3.0.0 ou supérieure",
        "Git pour le versionnement",
        "Un IDE (VS Code, Android Studio, ou IntelliJ IDEA)"
    ]
    for p in prereqs:
        doc.add_paragraph(p, style='List Bullet')
    
    doc.add_heading("5.2 Installation du Backend", level=2)
    
    doc.add_heading("Étape 1 : Cloner le dépôt", level=3)
    p = doc.add_paragraph()
    run = p.add_run("git clone <repository-url>\ncd sports-event-manager/backend")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("Étape 2 : Installer les dépendances", level=3)
    p = doc.add_paragraph()
    run = p.add_run("npm install")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("Étape 3 : Configurer l'environnement", level=3)
    p = doc.add_paragraph()
    run = p.add_run("cp .env.example .env")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    p = doc.add_paragraph()
    p.add_run("Éditez le fichier .env avec vos paramètres :")
    
    env_vars = [
        "PORT=3000",
        "MONGODB_URI=mongodb://localhost:27017/sports-event-manager",
        "JWT_SECRET=votre_secret_jwt_securise",
        "JWT_EXPIRES_IN=7d"
    ]
    for var in env_vars:
        p = doc.add_paragraph()
        run = p.add_run(var)
        run.font.name = 'Courier New'
        run.font.size = Pt(10)
    
    doc.add_heading("Étape 4 : Lancer le serveur", level=3)
    p = doc.add_paragraph()
    run = p.add_run("npm run dev")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("5.3 Installation du Frontend", level=2)
    
    doc.add_heading("Étape 1 : Naviguer vers le dossier Flutter", level=3)
    p = doc.add_paragraph()
    run = p.add_run("cd sports-event-manager/flutter_app")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("Étape 2 : Installer les dépendances", level=3)
    p = doc.add_paragraph()
    run = p.add_run("flutter pub get")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("Étape 3 : Générer le code", level=3)
    p = doc.add_paragraph()
    run = p.add_run("flutter pub run build_runner build --delete-conflicting-outputs")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_heading("Étape 4 : Lancer l'application", level=3)
    p = doc.add_paragraph()
    run = p.add_run("flutter run")
    run.font.name = 'Courier New'
    run.font.size = Pt(10)
    
    doc.add_page_break()

def add_api_documentation(doc):
    """Documentation API"""
    doc.add_heading("6. Documentation API", level=1)
    
    doc.add_heading("6.1 Authentification", level=2)
    
    table = doc.add_table(rows=6, cols=4)
    table.style = 'Table Grid'
    
    endpoints = [
        ("Méthode", "Endpoint", "Description", "Accès"),
        ("POST", "/api/auth/register", "Créer un compte", "Public"),
        ("POST", "/api/auth/login", "Se connecter", "Public"),
        ("POST", "/api/auth/logout", "Se déconnecter", "Authentifié"),
        ("POST", "/api/auth/refresh-token", "Rafraîchir le token", "Authentifié"),
        ("GET", "/api/auth/me", "Obtenir le profil", "Authentifié")
    ]
    for i, row_data in enumerate(endpoints):
        for j, cell_text in enumerate(row_data):
            table.rows[i].cells[j].text = cell_text
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    doc.add_heading("6.2 Tournois", level=2)
    
    table = doc.add_table(rows=7, cols=4)
    table.style = 'Table Grid'
    
    endpoints = [
        ("Méthode", "Endpoint", "Description", "Accès"),
        ("GET", "/api/tournaments", "Liste des tournois", "Public"),
        ("POST", "/api/tournaments", "Créer un tournoi", "Organisateur"),
        ("GET", "/api/tournaments/:id", "Détails d'un tournoi", "Public"),
        ("PUT", "/api/tournaments/:id", "Modifier un tournoi", "Organisateur"),
        ("POST", "/api/tournaments/:id/register", "Inscrire une équipe", "Capitaine"),
        ("POST", "/api/tournaments/:id/generate-bracket", "Générer le tableau", "Organisateur")
    ]
    for i, row_data in enumerate(endpoints):
        for j, cell_text in enumerate(row_data):
            table.rows[i].cells[j].text = cell_text
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True
    
    doc.add_paragraph()
    
    doc.add_heading("6.3 Matchs", level=2)
    
    table = doc.add_table(rows=5, cols=4)
    table.style = 'Table Grid'
    
    endpoints = [
        ("Méthode", "Endpoint", "Description", "Accès"),
        ("GET", "/api/matches", "Liste des matchs", "Public"),
        ("GET", "/api/matches/:id", "Détails d'un match", "Public"),
        ("PUT", "/api/matches/:id/score", "Mettre à jour le score", "Organisateur"),
        ("POST", "/api/matches/:id/events", "Ajouter un événement", "Organisateur")
    ]
    for i, row_data in enumerate(endpoints):
        for j, cell_text in enumerate(row_data):
            table.rows[i].cells[j].text = cell_text
        if i == 0:
            for cell in table.rows[i].cells:
                cell.paragraphs[0].runs[0].font.bold = True


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(script_dir, "..", "Sports_Event_Manager_Documentation_Detaillee.docx")
    
    print("Création du document Word détaillé...")
    
    doc = create_document()
    
    print("  - Ajout de la page de titre...")
    add_title_page(doc)
    
    print("  - Ajout de la table des matières...")
    add_toc(doc)
    
    print("  - Ajout de l'introduction...")
    add_introduction(doc)
    
    print("  - Ajout des spécifications fonctionnelles...")
    add_functional_specs(doc)
    
    print("  - Ajout des spécifications techniques...")
    add_technical_specs(doc, script_dir)
    
    print("  - Ajout du document de conception...")
    add_design_document(doc, script_dir)
    
    print("  - Ajout du guide d'installation...")
    add_installation_guide(doc)
    
    print("  - Ajout de la documentation API...")
    add_api_documentation(doc)
    
    doc.save(output_path)
    print(f"\n[OK] Document cree avec succes : {output_path}")


if __name__ == "__main__":
    main()
