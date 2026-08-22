const db = require('better-sqlite3')('dahira.db');

// 1. Mettre à jour le nom du Dahira
db.prepare("UPDATE dahira SET name = 'Dahira Touba Dakar', address = 'Médina, Rue 11 x 8, Dakar' WHERE id = 'dahira_main'").run();

// 2. Vider les anciennes tables (sauf users) pour être propre
db.prepare('DELETE FROM members').run();
db.prepare('DELETE FROM campaigns').run();
db.prepare('DELETE FROM events').run();
db.prepare('DELETE FROM contributions').run();

// 3. Ajouter les membres (Votre équipe)
const insertMember = db.prepare('INSERT INTO members (id, name, phone, code, status, join_date) VALUES (?, ?, ?, ?, ?, ?)');
const members = [
  {id: 'm1', name: 'Mouhamed Sow', phone: '771112233', code: '1234', date: '2025-01-15'},
  {id: 'm2', name: 'Idrissa Wade', phone: '772223344', code: '1234', date: '2025-02-10'},
  {id: 'm3', name: 'Awa Segnane', phone: '773334455', code: '1234', date: '2025-03-05'},
  {id: 'm4', name: 'Pathé Ndione', phone: '774445566', code: '1234', date: '2025-04-20'},
  {id: 'm5', name: 'Habib Gueye', phone: '775556677', code: '1234', date: '2025-05-12'}
];
members.forEach(m => insertMember.run(m.id, m.name, m.phone, m.code, 'active', m.date));

// 4. Ajouter des Cagnottes
const insertCampaign = db.prepare('INSERT INTO campaigns (id, title, description, target_amount, current_amount, is_active, date_created) VALUES (?, ?, ?, ?, ?, ?, ?)');
insertCampaign.run('c1', 'Préparation Grand Magal 2026', "Fonds pour le transport, l'hébergement et le berndé de la délégation du Dahira à Touba.", 2000000, 850000, 1, '2026-08-01');
insertCampaign.run('c2', 'Caisse de Solidarité Ndogou', 'Participation pour la distribution de ndogou durant le mois de Ramadan.', 500000, 350000, 1, '2026-08-10');

// 5. Ajouter des Annonces / Événements
const insertEvent = db.prepare('INSERT INTO events (id, type, title, content, date, time, location, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
insertEvent.run('e1', 'event', 'Grand Récital de Xassaids', 'Tous les membres sont conviés au récital mensuel pour prier pour la communauté.', '25/08/2026', '16:00', 'Siège HLM, Dakar', '2026-08-18');
insertEvent.run('e2', 'announcement', 'Rappel Cotisations Mensuelles', "Il est rappelé à tous les membres de s'acquitter de leur cotisation du mois d'août via Wave ou Orange Money sur l'application.", null, null, null, '2026-08-19');
insertEvent.run('e3', 'event', 'Réunion du Bureau Exécutif', 'Rencontre des administrateurs et délégués pour faire le bilan du trimestre.', '30/08/2026', '10:00', 'Mosquée Massalikoul Jinaan', '2026-08-20');

// 6. Ajouter de l'historique de paiements (Contributions)
const insertContrib = db.prepare('INSERT INTO contributions (id, member_id, member_name, type, amount, payment_method, status, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
insertContrib.run('tr1', 'm1', 'Mouhamed Sow', 'Cotisation Mensuelle', 10000, 'Wave', 'paid', '2026-08-05T10:30:00Z');
insertContrib.run('tr2', 'm2', 'Idrissa Wade', 'Don - Cagnotte', 25000, 'Orange Money', 'paid', '2026-08-12T14:15:00Z');
insertContrib.run('tr3', 'm3', 'Awa Segnane', 'Cotisation Mensuelle', 10000, 'Wave', 'paid', '2026-08-15T09:45:00Z');
insertContrib.run('tr4', 'm4', 'Pathé Ndione', 'Hadiya', 50000, 'Espèces', 'paid', '2026-08-18T16:20:00Z');
insertContrib.run('tr5', 'm1', 'Mouhamed Sow', 'Don - Cagnotte', 15000, 'Wave', 'paid', '2026-08-19T11:10:00Z');

console.log('Données brutes générées avec succès !');
