-- ============================================================================
-- SISTEM INFORMASI MANAJEMEN SIDANG SKRIPSI (SIM-SIDANG)
-- DATA AWAL / SEED DATA
-- Diselaraskan dengan schema.sql, mockData.ts, dan aturan bisnis aktif
-- ============================================================================

-- 1. DATA DOSEN MASTER (29 Dosen Tetap IF UNIKOM)
-- Catatan: Trigger trg_auto_provision_dosen otomatis membuatkan akun di tabel pengguna
INSERT INTO dosen (id, nip, nidn, nama, kode, program_studi, email, profil_sinta_url, google_scholar_url) VALUES
('lec-1', '4127.70.06.005', '0401037901', 'Dian Dharmayanti', 'DDN', 'Teknik Informatika', 'dian.dharmayanti@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258821', 'https://scholar.google.com/citations?user=sVDc_g8AAAAJ'),
('lec-2', '4127.70.06.007', '0413067901', 'Andri Heryandi', 'ANH', 'Teknik Informatika', 'andri@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258867', 'https://scholar.google.com/citations?user=ZIhoi0YAAAAJ'),
('lec-3', '4127.70.06.141', '0417069202', 'Chrismikha Hardyanto', 'CHM', 'Teknik Informatika', 'chrismikha@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6719603', 'https://scholar.google.com/citations?user=hGcjddEAAAAJ'),
('lec-4', '4127.70.06.020', '0408078002', 'Iskandar Ikbal', 'IKB', 'Teknik Informatika', 'iskandar.ikbal@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/259132', 'https://scholar.google.com/citations?user=DcdKFtAAAAAJ'),
('lec-5', '4127.70.06.153', '0427118904', 'Sopian Alviana', 'SOA', 'Teknik Informatika', 'sopian.alviana@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6675491', 'https://scholar.google.com/citations?user=fAcZhp0AAAAJ'),
('lec-6', '4127.70.06.052', '0430108601', 'Angga Setiyadi', 'ASY', 'Teknik Informatika', 'angga.setiyadi@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258737', 'https://scholar.google.com/citations?user=Y0X2xvsAAAAJ'),
('lec-7', '4127.70.06.025', '0418048402', 'Alif Finandhita', 'ALF', 'Teknik Informatika', 'alif.finandhita@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6104317', 'https://scholar.google.com/citations?user=22GFLzIAAAAJ'),
('lec-8', '4127.70.06.024', '0405068601', 'Adam Mukharil Bachtiar', 'AMB', 'Teknik Informatika', 'adam@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258851', 'https://scholar.google.com/citations?user=LFSe-FkAAAAJ'),
('lec-9', '4127.70.06.129', '0412068802', 'Anna Dara Andriana', 'ADA', 'Teknik Informatika', 'anna.dara.andriana@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258891', 'https://scholar.google.com/citations?user=PN5HTr8AAAAJ'),
('lec-10', '4127.70.06.135', '0411068810', 'Dedeng Hirawan', 'DDH', 'Teknik Informatika', 'dedeng@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/5991988', 'https://scholar.google.com/citations?user=wclz8eAAAAAJ'),
('lec-11', '4127.70.06.139', '0427019102', 'Didit Andri Jatmiko', 'DAJ', 'Teknik Informatika', 'didit@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6681765', 'https://scholar.google.com/citations?user=GP3ZX4kAAAAJ'),
('lec-12', '4127.70.06.157', '9904213182', 'Donny Reza', 'DRZ', 'Teknik Informatika', 'donnyreza@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6006784', 'https://scholar.google.com/citations?user=U1VE3QwAAAAJ'),
('lec-13', '4127.70.06.125', '0419018003', 'Ednawati Rainarli', 'EDN', 'Teknik Informatika', 'ednawati.rainarli@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/5990417', 'https://scholar.google.com/citations?user=yIpYzMYAAAAJ'),
('lec-14', '4127.70.06.091', '0420058601', 'Eko Budi Setiawan', 'EKB', 'Teknik Informatika', 'eko@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6003867', 'https://scholar.google.com/citations?user=479my4oAAAAJ'),
('lec-15', '4127.70.06.144', '0427049201', 'Fakhrian Fadlia Adiwijaya', 'FFA', 'Teknik Informatika', 'fakhrian@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6721333', 'https://scholar.google.com/citations?user=cL1yXxAAAAAJ'),
('lec-16', '4127.70.06.022', '0420128103', 'Galih Hermawan', 'GAL', 'Teknik Informatika', 'galih.hermawan@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258217', 'https://scholar.google.com/citations?user=jPQg7owAAAAJ'),
('lec-17', '4127.70.06.128', '0420088901', 'Gentisya Tri Mardiani', 'GTM', 'Teknik Informatika', 'gentisya.tri.mardiani@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258860', 'https://scholar.google.com/citations?user=vYVLJlAAAAAJ'),
('lec-18', '4127.70.06.134', '0415088802', 'Hanhan Maulana', 'HHM', 'Teknik Informatika', 'hanhan@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/6003865', 'https://scholar.google.com/citations?user=ozGaMLEAAAAJ'),
('lec-19', '4127.70.06.009', '0405047901', 'Irawan Afrianto', 'IRA', 'Teknik Informatika', 'irawan.afrianto@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/5985954', 'https://scholar.google.com/citations?user=-gD3gykAAAAJ'),
('lec-20', '4127.70.06.019', '0412078001', 'Irfan Maliki', 'IRM', 'Teknik Informatika', 'irfan.maliki@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258853', 'https://scholar.google.com/citations?user=vmWvXCsAAAAJ'),
('lec-21', '4127.70.06.092', '0431088402', 'Kania Evita Dewi', 'KED', 'Teknik Informatika', 'kania.evita.dewi@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258639', 'https://scholar.google.com/citations?user=W5W1ifQAAAAJ'),
('lec-22', '4127.70.06.122', '0407087504', 'Nelly Indriani Widiastuti', 'NIW', 'Teknik Informatika', 'nelly.indriani@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258656', 'https://scholar.google.com/citations?user=Nnt4D7MAAAAJ'),
('lec-23', '4127.70.06.023', '0407038601', 'Rani Susanto', 'RAN', 'Teknik Informatika', 'rani.susanto@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258732', 'https://scholar.google.com/citations?user=1gakK-IAAAAJ'),
('lec-24', '4127.70.06.127', '0409057201', 'Riani Lubis', 'RAL', 'Teknik Informatika', 'riani.lubis@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258776', 'https://scholar.google.com/citations?user=Nnt4D7MAAAAJ'),
('lec-25', '4127.70.06.132', '0410088802', 'Richi Dwi Agustia', 'RDA', 'Teknik Informatika', 'richi@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258671', 'https://scholar.google.com/citations?user=ZfGQxCkAAAAJ'),
('lec-26', '4127.70.06.026', '0408118001', 'Sufa Atin', 'SUF', 'Teknik Informatika', 'sufaatin@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258768', 'https://scholar.google.com/citations?user=URAH5vMAAAAJ'),
('lec-27', '4127.70.06.017', '0416126901', 'Taryana Suryana', 'TAR', 'Teknik Informatika', 'taryanarx@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258260', 'https://scholar.google.com/citations?user=c5vUJXQAAAAJ'),
('lec-28', '4127.70.06.006', '0419066901', 'Tati Harihayati Mardzuki', 'THM', 'Teknik Informatika', 'tati.harihayati@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258733', 'https://scholar.google.com/citations?user=M1_IJLAAAAAJ'),
('lec-29', '4127.70.06.090', '0414118302', 'Utami Dewi Widianti', 'UDW', 'Teknik Informatika', 'utami.dewi.widianti@email.unikom.ac.id', 'https://sinta.kemdiktisaintek.go.id/authors/profile/258735', 'https://scholar.google.com/citations?user=d9zwGIcAAAAJ')
ON CONFLICT (id) DO UPDATE SET 
    nip = EXCLUDED.nip,
    nidn = EXCLUDED.nidn,
    nama = EXCLUDED.nama,
    kode = EXCLUDED.kode,
    program_studi = EXCLUDED.program_studi,
    email = EXCLUDED.email,
    profil_sinta_url = EXCLUDED.profil_sinta_url,
    google_scholar_url = EXCLUDED.google_scholar_url;

-- 1B. DATA BIDANG KEAHLIAN & RELASI DOSEN-KEAHLIAN (Normalisasi 3NF)
INSERT INTO bidang_keahlian (id, nama) VALUES
('bk-software-engineering', 'Software Engineering'),
('bk-data-mining', 'Data Mining'),
('bk-basis-data', 'Basis Data'),
('bk-data-warehouse', 'Data Warehouse'),
('bk-manajemen-data', 'Manajemen Data'),
('bk-web-development', 'Web Development'),
('bk-mobile-development', 'Mobile Development'),
('bk-educational-technology', 'Educational Technology'),
('bk-ai', 'AI'),
('bk-systems-analysis', 'Systems Analysis'),
('bk-edge-computing', 'Edge Computing'),
('bk-cloud-computing', 'Cloud Computing'),
('bk-iot', 'IoT'),
('bk-network-security', 'Network Security'),
('bk-multimedia', 'Multimedia'),
('bk-ar', 'AR'),
('bk-microservices', 'Microservices'),
('bk-information-security', 'Information Security'),
('bk-digital-forensics', 'Digital Forensics'),
('bk-cybersecurity', 'Cybersecurity'),
('bk-ui-design', 'UI Design'),
('bk-hci', 'HCI'),
('bk-ux', 'UX'),
('bk-software-testing', 'Software Testing'),
('bk-usability-engineering', 'Usability Engineering'),
('bk-oop', 'OOP'),
('bk-ml', 'ML'),
('bk-software-modeling', 'Software Modeling'),
('bk-information-management', 'Information Management'),
('bk-erp', 'ERP'),
('bk-crm', 'CRM'),
('bk-scm', 'SCM'),
('bk-digital-marketing', 'Digital Marketing'),
('bk-deep-learning', 'Deep Learning'),
('bk-computer-vision', 'Computer Vision'),
('bk-smart-agriculture', 'Smart Agriculture'),
('bk-image-processing', 'Image Processing'),
('bk-embedded-system', 'Embedded System'),
('bk-machine-learning', 'Machine Learning'),
('bk-embedded-systems', 'Embedded Systems'),
('bk-robotics', 'Robotics'),
('bk-persuasive-technology', 'Persuasive Technology'),
('bk-big-data-analytics', 'Big Data Analytics'),
('bk-llm', 'LLM'),
('bk-rag', 'RAG'),
('bk-database', 'Database'),
('bk-project-management', 'Project Management'),
('bk-cscw', 'CSCW'),
('bk-game-development', 'Game Development'),
('bk-gis', 'GIS'),
('bk-devops', 'DevOps'),
('bk-digital-twin', 'Digital Twin'),
('bk-ar-vr', 'AR/VR'),
('bk-blockchain', 'Blockchain'),
('bk-metaverse', 'Metaverse'),
('bk-nlp', 'NLP'),
('bk-information-extraction', 'Information Extraction'),
('bk-social-media-analysis', 'Social Media Analysis'),
('bk-information-retrieval', 'Information Retrieval'),
('bk-text-mining', 'Text Mining'),
('bk-dss', 'DSS'),
('bk-business-intelligence', 'Business Intelligence'),
('bk-simulation-system', 'Simulation System'),
('bk-assistive-technology', 'Assistive Technology'),
('bk-security-policy', 'Security Policy'),
('bk-data-management', 'Data Management'),
('bk-information-assurance', 'Information Assurance'),
('bk-optimasi-sistem', 'Optimasi Sistem'),
('bk-jaringan-komputer', 'Jaringan Komputer'),
('bk-systems-analysis-design', 'Systems Analysis & Design'),
('bk-data-structures', 'Data Structures'),
('bk-algorithms', 'Algorithms'),
('bk-enterprise-is', 'Enterprise IS'),
('bk-human-centered-computing', 'Human-Centered Computing'),
('bk-knowledge-management', 'Knowledge Management')
ON CONFLICT (nama) DO NOTHING;

INSERT INTO dosen_keahlian (id, dosen_id, bidang_keahlian_id) VALUES
('dk-lec-1-bk-software-engineering', 'lec-1', 'bk-software-engineering'),
('dk-lec-1-bk-data-mining', 'lec-1', 'bk-data-mining'),
('dk-lec-1-bk-basis-data', 'lec-1', 'bk-basis-data'),
('dk-lec-1-bk-data-warehouse', 'lec-1', 'bk-data-warehouse'),
('dk-lec-1-bk-manajemen-data', 'lec-1', 'bk-manajemen-data'),
('dk-lec-3-bk-web-development', 'lec-3', 'bk-web-development'),
('dk-lec-3-bk-mobile-development', 'lec-3', 'bk-mobile-development'),
('dk-lec-3-bk-educational-technology', 'lec-3', 'bk-educational-technology'),
('dk-lec-3-bk-ai', 'lec-3', 'bk-ai'),
('dk-lec-3-bk-software-engineering', 'lec-3', 'bk-software-engineering'),
('dk-lec-3-bk-systems-analysis', 'lec-3', 'bk-systems-analysis'),
('dk-lec-4-bk-edge-computing', 'lec-4', 'bk-edge-computing'),
('dk-lec-4-bk-cloud-computing', 'lec-4', 'bk-cloud-computing'),
('dk-lec-4-bk-iot', 'lec-4', 'bk-iot'),
('dk-lec-4-bk-network-security', 'lec-4', 'bk-network-security'),
('dk-lec-4-bk-multimedia', 'lec-4', 'bk-multimedia'),
('dk-lec-4-bk-ar', 'lec-4', 'bk-ar'),
('dk-lec-4-bk-ai', 'lec-4', 'bk-ai'),
('dk-lec-6-bk-web-development', 'lec-6', 'bk-web-development'),
('dk-lec-6-bk-microservices', 'lec-6', 'bk-microservices'),
('dk-lec-6-bk-information-security', 'lec-6', 'bk-information-security'),
('dk-lec-6-bk-network-security', 'lec-6', 'bk-network-security'),
('dk-lec-6-bk-digital-forensics', 'lec-6', 'bk-digital-forensics'),
('dk-lec-6-bk-cybersecurity', 'lec-6', 'bk-cybersecurity'),
('dk-lec-7-bk-software-engineering', 'lec-7', 'bk-software-engineering'),
('dk-lec-7-bk-data-mining', 'lec-7', 'bk-data-mining'),
('dk-lec-7-bk-ui-design', 'lec-7', 'bk-ui-design'),
('dk-lec-7-bk-hci', 'lec-7', 'bk-hci'),
('dk-lec-7-bk-ux', 'lec-7', 'bk-ux'),
('dk-lec-7-bk-microservices', 'lec-7', 'bk-microservices'),
('dk-lec-7-bk-software-testing', 'lec-7', 'bk-software-testing'),
('dk-lec-7-bk-usability-engineering', 'lec-7', 'bk-usability-engineering'),
('dk-lec-8-bk-software-engineering', 'lec-8', 'bk-software-engineering'),
('dk-lec-8-bk-oop', 'lec-8', 'bk-oop'),
('dk-lec-8-bk-mobile-development', 'lec-8', 'bk-mobile-development'),
('dk-lec-8-bk-software-testing', 'lec-8', 'bk-software-testing'),
('dk-lec-8-bk-ai', 'lec-8', 'bk-ai'),
('dk-lec-8-bk-ml', 'lec-8', 'bk-ml'),
('dk-lec-8-bk-data-mining', 'lec-8', 'bk-data-mining'),
('dk-lec-9-bk-software-modeling', 'lec-9', 'bk-software-modeling'),
('dk-lec-9-bk-systems-analysis', 'lec-9', 'bk-systems-analysis'),
('dk-lec-9-bk-information-management', 'lec-9', 'bk-information-management'),
('dk-lec-9-bk-erp', 'lec-9', 'bk-erp'),
('dk-lec-9-bk-crm', 'lec-9', 'bk-crm'),
('dk-lec-9-bk-scm', 'lec-9', 'bk-scm'),
('dk-lec-9-bk-digital-marketing', 'lec-9', 'bk-digital-marketing'),
('dk-lec-10-bk-deep-learning', 'lec-10', 'bk-deep-learning'),
('dk-lec-10-bk-computer-vision', 'lec-10', 'bk-computer-vision'),
('dk-lec-10-bk-iot', 'lec-10', 'bk-iot'),
('dk-lec-10-bk-smart-agriculture', 'lec-10', 'bk-smart-agriculture'),
('dk-lec-10-bk-image-processing', 'lec-10', 'bk-image-processing'),
('dk-lec-10-bk-ai', 'lec-10', 'bk-ai'),
('dk-lec-10-bk-embedded-system', 'lec-10', 'bk-embedded-system'),
('dk-lec-11-bk-ai', 'lec-11', 'bk-ai'),
('dk-lec-11-bk-machine-learning', 'lec-11', 'bk-machine-learning'),
('dk-lec-11-bk-computer-vision', 'lec-11', 'bk-computer-vision'),
('dk-lec-11-bk-iot', 'lec-11', 'bk-iot'),
('dk-lec-11-bk-embedded-systems', 'lec-11', 'bk-embedded-systems'),
('dk-lec-11-bk-network-security', 'lec-11', 'bk-network-security'),
('dk-lec-11-bk-robotics', 'lec-11', 'bk-robotics'),
('dk-lec-13-bk-machine-learning', 'lec-13', 'bk-machine-learning'),
('dk-lec-13-bk-digital-forensics', 'lec-13', 'bk-digital-forensics'),
('dk-lec-13-bk-image-processing', 'lec-13', 'bk-image-processing'),
('dk-lec-13-bk-data-mining', 'lec-13', 'bk-data-mining'),
('dk-lec-14-bk-web-development', 'lec-14', 'bk-web-development'),
('dk-lec-14-bk-mobile-development', 'lec-14', 'bk-mobile-development'),
('dk-lec-14-bk-information-security', 'lec-14', 'bk-information-security'),
('dk-lec-14-bk-digital-forensics', 'lec-14', 'bk-digital-forensics'),
('dk-lec-14-bk-cybersecurity', 'lec-14', 'bk-cybersecurity'),
('dk-lec-14-bk-persuasive-technology', 'lec-14', 'bk-persuasive-technology'),
('dk-lec-15-bk-machine-learning', 'lec-15', 'bk-machine-learning'),
('dk-lec-15-bk-data-mining', 'lec-15', 'bk-data-mining'),
('dk-lec-15-bk-big-data-analytics', 'lec-15', 'bk-big-data-analytics'),
('dk-lec-15-bk-data-warehouse', 'lec-15', 'bk-data-warehouse'),
('dk-lec-15-bk-manajemen-data', 'lec-15', 'bk-manajemen-data'),
('dk-lec-16-bk-web-development', 'lec-16', 'bk-web-development'),
('dk-lec-16-bk-ai', 'lec-16', 'bk-ai'),
('dk-lec-16-bk-machine-learning', 'lec-16', 'bk-machine-learning'),
('dk-lec-16-bk-deep-learning', 'lec-16', 'bk-deep-learning'),
('dk-lec-16-bk-data-mining', 'lec-16', 'bk-data-mining'),
('dk-lec-16-bk-llm', 'lec-16', 'bk-llm'),
('dk-lec-16-bk-rag', 'lec-16', 'bk-rag'),
('dk-lec-17-bk-web-development', 'lec-17', 'bk-web-development'),
('dk-lec-17-bk-database', 'lec-17', 'bk-database'),
('dk-lec-17-bk-software-modeling', 'lec-17', 'bk-software-modeling'),
('dk-lec-17-bk-systems-analysis', 'lec-17', 'bk-systems-analysis'),
('dk-lec-17-bk-project-management', 'lec-17', 'bk-project-management'),
('dk-lec-17-bk-crm', 'lec-17', 'bk-crm'),
('dk-lec-18-bk-software-engineering', 'lec-18', 'bk-software-engineering'),
('dk-lec-18-bk-iot', 'lec-18', 'bk-iot'),
('dk-lec-18-bk-usability-engineering', 'lec-18', 'bk-usability-engineering'),
('dk-lec-18-bk-cscw', 'lec-18', 'bk-cscw'),
('dk-lec-18-bk-hci', 'lec-18', 'bk-hci'),
('dk-lec-18-bk-game-development', 'lec-18', 'bk-game-development'),
('dk-lec-18-bk-gis', 'lec-18', 'bk-gis'),
('dk-lec-19-bk-devops', 'lec-19', 'bk-devops'),
('dk-lec-19-bk-cloud-computing', 'lec-19', 'bk-cloud-computing'),
('dk-lec-19-bk-cybersecurity', 'lec-19', 'bk-cybersecurity'),
('dk-lec-19-bk-digital-forensics', 'lec-19', 'bk-digital-forensics'),
('dk-lec-19-bk-digital-twin', 'lec-19', 'bk-digital-twin'),
('dk-lec-19-bk-ar-vr', 'lec-19', 'bk-ar-vr'),
('dk-lec-19-bk-blockchain', 'lec-19', 'bk-blockchain'),
('dk-lec-19-bk-metaverse', 'lec-19', 'bk-metaverse'),
('dk-lec-20-bk-ai', 'lec-20', 'bk-ai'),
('dk-lec-20-bk-machine-learning', 'lec-20', 'bk-machine-learning'),
('dk-lec-20-bk-deep-learning', 'lec-20', 'bk-deep-learning'),
('dk-lec-20-bk-big-data-analytics', 'lec-20', 'bk-big-data-analytics'),
('dk-lec-20-bk-nlp', 'lec-20', 'bk-nlp'),
('dk-lec-20-bk-computer-vision', 'lec-20', 'bk-computer-vision'),
('dk-lec-20-bk-project-management', 'lec-20', 'bk-project-management'),
('dk-lec-21-bk-machine-learning', 'lec-21', 'bk-machine-learning'),
('dk-lec-22-bk-ai', 'lec-22', 'bk-ai'),
('dk-lec-22-bk-nlp', 'lec-22', 'bk-nlp'),
('dk-lec-22-bk-information-extraction', 'lec-22', 'bk-information-extraction'),
('dk-lec-22-bk-social-media-analysis', 'lec-22', 'bk-social-media-analysis'),
('dk-lec-22-bk-ml', 'lec-22', 'bk-ml'),
('dk-lec-22-bk-information-retrieval', 'lec-22', 'bk-information-retrieval'),
('dk-lec-22-bk-text-mining', 'lec-22', 'bk-text-mining'),
('dk-lec-23-bk-big-data-analytics', 'lec-23', 'bk-big-data-analytics'),
('dk-lec-23-bk-systems-analysis', 'lec-23', 'bk-systems-analysis'),
('dk-lec-23-bk-information-management', 'lec-23', 'bk-information-management'),
('dk-lec-23-bk-dss', 'lec-23', 'bk-dss'),
('dk-lec-23-bk-scm', 'lec-23', 'bk-scm'),
('dk-lec-24-bk-big-data-analytics', 'lec-24', 'bk-big-data-analytics'),
('dk-lec-24-bk-business-intelligence', 'lec-24', 'bk-business-intelligence'),
('dk-lec-24-bk-simulation-system', 'lec-24', 'bk-simulation-system'),
('dk-lec-24-bk-dss', 'lec-24', 'bk-dss'),
('dk-lec-24-bk-cscw', 'lec-24', 'bk-cscw'),
('dk-lec-25-bk-ai', 'lec-25', 'bk-ai'),
('dk-lec-25-bk-hci', 'lec-25', 'bk-hci'),
('dk-lec-25-bk-computer-vision', 'lec-25', 'bk-computer-vision'),
('dk-lec-25-bk-usability-engineering', 'lec-25', 'bk-usability-engineering'),
('dk-lec-25-bk-game-development', 'lec-25', 'bk-game-development'),
('dk-lec-25-bk-ar-vr', 'lec-25', 'bk-ar-vr'),
('dk-lec-25-bk-assistive-technology', 'lec-25', 'bk-assistive-technology'),
('dk-lec-26-bk-security-policy', 'lec-26', 'bk-security-policy'),
('dk-lec-26-bk-project-management', 'lec-26', 'bk-project-management'),
('dk-lec-26-bk-data-management', 'lec-26', 'bk-data-management'),
('dk-lec-26-bk-information-assurance', 'lec-26', 'bk-information-assurance'),
('dk-lec-26-bk-optimasi-sistem', 'lec-26', 'bk-optimasi-sistem'),
('dk-lec-27-bk-software-engineering', 'lec-27', 'bk-software-engineering'),
('dk-lec-27-bk-web-development', 'lec-27', 'bk-web-development'),
('dk-lec-27-bk-jaringan-komputer', 'lec-27', 'bk-jaringan-komputer'),
('dk-lec-27-bk-basis-data', 'lec-27', 'bk-basis-data'),
('dk-lec-27-bk-iot', 'lec-27', 'bk-iot'),
('dk-lec-28-bk-big-data-analytics', 'lec-28', 'bk-big-data-analytics'),
('dk-lec-28-bk-systems-analysis-design', 'lec-28', 'bk-systems-analysis-design'),
('dk-lec-28-bk-data-structures', 'lec-28', 'bk-data-structures'),
('dk-lec-28-bk-algorithms', 'lec-28', 'bk-algorithms'),
('dk-lec-28-bk-dss', 'lec-28', 'bk-dss'),
('dk-lec-28-bk-enterprise-is', 'lec-28', 'bk-enterprise-is'),
('dk-lec-29-bk-ux', 'lec-29', 'bk-ux'),
('dk-lec-29-bk-ui-design', 'lec-29', 'bk-ui-design'),
('dk-lec-29-bk-human-centered-computing', 'lec-29', 'bk-human-centered-computing'),
('dk-lec-29-bk-project-management', 'lec-29', 'bk-project-management'),
('dk-lec-29-bk-knowledge-management', 'lec-29', 'bk-knowledge-management')
ON CONFLICT (dosen_id, bidang_keahlian_id) DO NOTHING;

-- 2. DATA RUANGAN
INSERT INTO ruangan (id, nama, gedung, lantai, kapasitas) VALUES
('room-1', 'R6028', 'Gedung Smart Campus 6', 'Lantai 2', 25),
('room-2', 'R4417', 'Gedung Rektorat Lama', 'Lantai 4', 20),
('room-3', 'LAB 6', 'Laboratorium Terpadu', 'Lantai 3', 35),
('room-4', 'R5012', 'Gedung Smart Campus 5', 'Lantai 1', 20)
ON CONFLICT (id) DO UPDATE SET 
    nama = EXCLUDED.nama, 
    gedung = EXCLUDED.gedung, 
    lantai = EXCLUDED.lantai,
    kapasitas = EXCLUDED.kapasitas;

-- 3. DATA SLOT WAKTU
INSERT INTO slot_waktu (id, jam_mulai, jam_selesai, label, urutan) VALUES
('slot-1', '09:15:00', '10:30:00', '09.15 - 10.30', 1),
('slot-2', '10:30:00', '11:45:00', '10.30 - 11.45', 2),
('slot-3', '13:00:00', '14:15:00', '13.00 - 14.15', 3),
('slot-4', '14:15:00', '15:30:00', '14.15 - 15.30', 4)
ON CONFLICT (id) DO UPDATE SET 
    jam_mulai = EXCLUDED.jam_mulai, 
    jam_selesai = EXCLUDED.jam_selesai, 
    label = EXCLUDED.label,
    urutan = EXCLUDED.urutan;

-- 4. DATA MAHASISWA
-- Mencakup seluruh mahasiswa peserta seminar & sidang (arsip selesai, terjadwal, antrean)
-- Catatan: Trigger trg_auto_provision_mahasiswa otomatis membuatkan akun di tabel pengguna
INSERT INTO mahasiswa (nim, nama, program_studi, tahun_akademik, email) VALUES
-- Arsip Periode 2024/2025 Genap (Sudah Selesai Sidang)
('10119001', 'ACHMAD FAUZAN', 'Teknik Informatika', '2024/2025', '10119001@mahasiswa.ac.id'),
('10119045', 'CITRA LESTARI DEWI', 'Teknik Informatika', '2024/2025', '10119045@mahasiswa.ac.id'),
-- Sidang Terjadwal Periode 2025/2026 Genap
('10120262', 'SHANIA NUR LUTHFIA', 'Teknik Informatika', '2025/2026', '10120262@mahasiswa.ac.id'),
('10120101', 'BUDI SANTOSO', 'Teknik Informatika', '2025/2026', '10120101@mahasiswa.ac.id'),
('10120150', 'RENDY WIJAYA', 'Teknik Informatika', '2025/2026', '10120150@mahasiswa.ac.id'),
-- Antrean Sidang Periode 2025/2026 Genap (Lulus Seminar)
('10120188', 'MUHAMMAD FADHIL ARIFIN', 'Teknik Informatika', '2025/2026', '10120188@mahasiswa.ac.id'),
('10120204', 'ALIFAH SITI RAHMAWATI', 'Teknik Informatika', '2025/2026', '10120204@mahasiswa.ac.id'),
('10120340', 'DIMAS ARYA PRATAMA', 'Sistem Komputer', '2025/2026', '10120340@mahasiswa.ac.id'),
('10120095', 'KEVIN JONATHAN', 'Sistem Informasi', '2025/2026', '10120095@mahasiswa.ac.id'),
('10120412', 'NABILA PUTRI ANJANI', 'Sistem Informasi', '2025/2026', '10120412@mahasiswa.ac.id'),
-- Peserta Seminar Proposal/Kemajuan Periode 2025/2026 Genap
('10121001', 'FARHAN NURHIDAYAT', 'Teknik Informatika', '2025/2026', '10121001@mahasiswa.ac.id'),
('10121015', 'ZAHRA AULIA RAHMAN', 'Teknik Informatika', '2025/2026', '10121015@mahasiswa.ac.id'),
('10121088', 'GILANG RAMADHAN', 'Teknik Informatika', '2025/2026', '10121088@mahasiswa.ac.id')
ON CONFLICT (nim) DO UPDATE SET 
    nama = EXCLUDED.nama, 
    program_studi = EXCLUDED.program_studi,
    tahun_akademik = EXCLUDED.tahun_akademik;

-- 5. DATA PERIODE AKADEMIK (Pengendali Periode Sidang & Seminar)
INSERT INTO periode_akademik (id, tahun_akademik, semester, tanggal_mulai, tanggal_selesai, is_active, status) VALUES
('prd-2024-genap', '2024/2025', 'Genap', '2025-02-01', '2025-07-31', FALSE, 'selesai'),
('prd-2025-ganjil', '2025/2026', 'Ganjil', '2025-08-01', '2026-01-31', FALSE, 'selesai'),
('prd-2025-genap', '2025/2026', 'Genap', '2026-02-01', '2026-07-31', TRUE, 'berjalan'),
('prd-2026-ganjil', '2026/2027', 'Ganjil', '2026-08-01', '2027-01-31', FALSE, 'persiapan')
ON CONFLICT (tahun_akademik, semester) DO UPDATE SET 
    tanggal_mulai = EXCLUDED.tanggal_mulai,
    tanggal_selesai = EXCLUDED.tanggal_selesai,
    is_active = EXCLUDED.is_active,
    status = EXCLUDED.status;

-- 6. DATA PENDAFTARAN SEMINAR (Aturan 2.1 & 2.2: Prasyarat Wajib Sidang, same_schedule)
INSERT INTO pendaftaran_seminar (id, mahasiswa_nim, periode_akademik_id, judul_penelitian, jenis, dosen_pembimbing_id, status, status_kelulusan, pelaksanaan_terakhir_ke, nilai_akhir) VALUES
-- Arsip Lulus Seminar -> Sidang Selesai (2024/2025 Genap)
('sem-reg-10119001', '10119001', 'prd-2024-genap', 'Implementasi Algoritma K-Means Dalam Pengelompokan Data Penjualan Produk UKM', 'Skripsi', 'lec-2', 'selesai', 'lulus', 1, 89.00),
('sem-reg-10119045', '10119045', 'prd-2024-genap', 'Analisis Keamanan Jaringan Menggunakan Intrusion Detection System Berbasis Snort', 'Skripsi', 'lec-5', 'selesai', 'lulus', 1, 86.50),
-- Lulus Seminar pada Periode 2025/2026 Ganjil -> Mengikuti Sidang Periode 2025/2026 Genap
('sem-reg-10120262', '10120262', 'prd-2025-ganjil', 'Implementasi Algoritma Genetika Dalam Optimasi Penjadwalan Sidang Skripsi Berbasis Matriks', 'Skripsi', 'lec-2', 'selesai', 'lulus', 1, 87.50),
('sem-reg-10120101', '10120101', 'prd-2025-ganjil', 'Rancang Bangun Sistem Presensi Mahasiswa Berbasis Pengenalan Wajah dengan CNN', 'Skripsi', 'lec-5', 'selesai', 'lulus', 1, 85.00),
('sem-reg-10120150', '10120150', 'prd-2025-ganjil', 'Analisis Sentimen Opini Publik Pada Platform X Terhadap Pemilu Menggunakan IndoBERT', 'Skripsi', 'lec-4', 'selesai', 'lulus', 1, 88.50),
('sem-reg-10120188', '10120188', 'prd-2025-ganjil', 'Pengembangan Microservices Architecture Pada E-Commerce Menggunakan Docker & Kubernetes', 'Skripsi', 'lec-5', 'selesai', 'lulus', 1, 86.00),
('sem-reg-10120204', '10120204', 'prd-2025-ganjil', 'Klasifikasi Penyakit Daun Padi Menggunakan Arsitektur MobileNetV2 dan Transfer Learning', 'Skripsi', 'lec-6', 'selesai', 'lulus', 1, 89.00),
('sem-reg-10120340', '10120340', 'prd-2025-ganjil', 'Sistem Deteksi Intrusi Jaringan Berbasis Deep Learning Menggunakan Dataset CIC-IDS2017', 'Tugas Akhir', 'lec-4', 'selesai', 'lulus', 1, 84.00),
('sem-reg-10120095', '10120095', 'prd-2025-ganjil', 'Implementasi Smart Contract Blockchain Ethereum untuk Verifikasi Ijazah Digital', 'Skripsi', 'lec-1', 'selesai', 'lulus', 1, 88.00),
('sem-reg-10120412', '10120412', 'prd-2025-ganjil', 'Desain Pengalaman Pengguna (UI/UX) Aplikasi Telemedisin Lansia Menggunakan Metode Design Thinking', 'Tugas Akhir', 'lec-7', 'selesai', 'lulus', 1, 90.00),
-- Seminar Aktif Periode 2025/2026 Genap
('sem-reg-10121001', '10121001', 'prd-2025-genap', 'Implementasi Arsitektur RAG (Retrieval-Augmented Generation) pada Sistem Tanya Jawab Akademik', 'Skripsi', 'lec-2', 'terjadwal', 'belum_seminar', 1, NULL),
('sem-reg-10121015', '10121015', 'prd-2025-genap', 'Analisis Komparasi Model YOLOv8 dan YOLOv9 dalam Deteksi Kerusakan Jalan Raya', 'Skripsi', 'lec-4', 'terdaftar', 'belum_seminar', 1, NULL),
-- Seminar Ulang (Percobaan ke-1 Belum Lulus di 2025/2026 Ganjil -> Percobaan ke-2 di 2025/2026 Genap)
('sem-reg-10121088', '10121088', 'prd-2025-ganjil', 'Implementasi Algoritma Q-Learning pada Agen Navigasi Robot Pembersih Lantai', 'Skripsi', 'lec-5', 'terdaftar', 'belum_lulus', 2, NULL)
ON CONFLICT (id) DO UPDATE SET 
    judul_penelitian = EXCLUDED.judul_penelitian,
    status = EXCLUDED.status,
    status_kelulusan = EXCLUDED.status_kelulusan,
    pelaksanaan_terakhir_ke = EXCLUDED.pelaksanaan_terakhir_ke,
    nilai_akhir = EXCLUDED.nilai_akhir;

-- 7. DATA PELAKSANAAN SEMINAR (Riwayat Percobaan & cross_period)
-- Catatan: Pada seminar, dosen_reviewer_id <> dosen_pembimbing_id dan dapat bernilai NULL jika belum dipilih admin
INSERT INTO pelaksanaan_seminar (id, pendaftaran_seminar_id, pelaksanaan_ke, periode_akademik_id, dosen_reviewer_id, dosen_pembimbing_id, tanggal, slot_waktu_id, ruangan_id, status_pelaksanaan, hasil, nilai, catatan_revisi) VALUES
-- Arsip Seminar Lulus (2024/2025 Genap)
('sem-exe-10119001-1', 'sem-reg-10119001', 1, 'prd-2024-genap', 'lec-1', 'lec-2', '2025-02-05', 'slot-1', 'room-1', 'completed', 'lulus', 89.00, 'Layak lanjut sidang skripsi'),
('sem-exe-10119045-1', 'sem-reg-10119045', 1, 'prd-2024-genap', 'lec-4', 'lec-5', '2025-02-05', 'slot-2', 'room-2', 'completed', 'lulus', 86.50, 'Layak lanjut sidang skripsi'),
-- Seminar Lulus Periode 2025/2026 Ganjil (Tanggal berada dalam rentang 2025-08-01 s.d 2026-01-31)
('sem-exe-10120262-1', 'sem-reg-10120262', 1, 'prd-2025-ganjil', 'lec-1', 'lec-2', '2026-01-15', 'slot-1', 'room-1', 'completed', 'lulus', 87.50, 'Naskah seminar proposal disetujui untuk lanjut ke sidang skripsi'),
('sem-exe-10120101-1', 'sem-reg-10120101', 1, 'prd-2025-ganjil', 'lec-4', 'lec-5', '2026-01-15', 'slot-2', 'room-2', 'completed', 'lulus', 85.00, 'Perbaiki metodologi evaluasi sebelum sidang akhir'),
('sem-exe-10120150-1', 'sem-reg-10120150', 1, 'prd-2025-ganjil', 'lec-2', 'lec-4', '2026-01-16', 'slot-1', 'room-1', 'completed', 'lulus', 88.50, 'Lulus tanpa revisi mayor'),
('sem-exe-10120188-1', 'sem-reg-10120188', 1, 'prd-2025-ganjil', 'lec-1', 'lec-5', '2026-01-16', 'slot-2', 'room-3', 'completed', 'lulus', 86.00, 'Lulus dengan perbaikan dokumentasi arsitektur'),
('sem-exe-10120204-1', 'sem-reg-10120204', 1, 'prd-2025-ganjil', 'lec-3', 'lec-6', '2026-01-17', 'slot-1', 'room-2', 'completed', 'lulus', 89.00, 'Lulus dengan predikat sangat baik'),
('sem-exe-10120340-1', 'sem-reg-10120340', 1, 'prd-2025-ganjil', 'lec-2', 'lec-4', '2026-01-17', 'slot-2', 'room-1', 'completed', 'lulus', 84.00, 'Siapkan perangkat demo pada saat sidang'),
('sem-exe-10120095-1', 'sem-reg-10120095', 1, 'prd-2025-ganjil', 'lec-6', 'lec-1', '2026-01-18', 'slot-1', 'room-3', 'completed', 'lulus', 88.00, 'Lulus, lanjutkan pengujian smart contract'),
('sem-exe-10120412-1', 'sem-reg-10120412', 1, 'prd-2025-ganjil', 'lec-5', 'lec-7', '2026-01-18', 'slot-2', 'room-2', 'completed', 'lulus', 90.00, 'Lulus dengan predikat sangat baik'),
-- Seminar Aktif Periode 2025/2026 Genap
('sem-exe-10121001-1', 'sem-reg-10121001', 1, 'prd-2025-genap', 'lec-1', 'lec-2', '2026-03-02', 'slot-3', 'room-2', 'scheduled', 'belum_dinilai', NULL, 'Naskah seminar proposal BAB 1-3 lengkap dan telah disetujui pembimbing'),
('sem-exe-10121015-1', 'sem-reg-10121015', 1, 'prd-2025-genap', NULL, 'lec-4', NULL, NULL, NULL, 'unassigned', 'belum_dinilai', NULL, 'Menunggu admin menentukan Dosen Reviewer di Papan Jadwal'),
-- Percobaan ke-1 Belum Lulus di Periode Ganjil -> Percobaan ke-2 Antrean di Periode Genap (same_schedule)
('sem-exe-10121088-1', 'sem-reg-10121088', 1, 'prd-2025-ganjil', 'lec-3', 'lec-5', '2026-01-18', 'slot-3', 'room-1', 'completed', 'belum_lulus', 58.00, 'Kajian pustaka dan formulasi reward function algoritma Q-Learning belum matang. Diwajibkan seminar ulang.'),
('sem-exe-10121088-2', 'sem-reg-10121088', 2, 'prd-2025-genap', 'lec-3', 'lec-5', NULL, NULL, NULL, 'unassigned', 'belum_dinilai', NULL, 'Penjadwalan ulang seminar (Percobaan ke-2)')
ON CONFLICT (id) DO UPDATE SET 
    dosen_reviewer_id = EXCLUDED.dosen_reviewer_id,
    tanggal = EXCLUDED.tanggal,
    slot_waktu_id = EXCLUDED.slot_waktu_id,
    ruangan_id = EXCLUDED.ruangan_id,
    status_pelaksanaan = EXCLUDED.status_pelaksanaan,
    hasil = EXCLUDED.hasil,
    nilai = EXCLUDED.nilai;

-- 8. DATA PENGAJUAN SIDANG (Hanya Mahasiswa Lulus Seminar - Aturan 2.1)
-- P1 (Ketua Penguji) terkunci dari Reviewer Seminar Lulus; P2 terkunci dari Pembimbing Seminar; P3 ditentukan Admin
INSERT INTO pengajuan_sidang (id, mahasiswa_nim, periode_akademik_id, pendaftaran_seminar_id, pelaksanaan_seminar_id, judul_skripsi, jenis, dosen_reviewer_id, dosen_pembimbing_id, dosen_penguji3_id, nilai_seminar, status, catatan) VALUES
-- Arsip Sidang Selesai (Periode 2024/2025 Genap - tampil di Rekap & Laporan Selesai Sidang)
('sch-091', '10119001', 'prd-2024-genap', 'sem-reg-10119001', 'sem-exe-10119001-1', 'Implementasi Algoritma K-Means Dalam Pengelompokan Data Penjualan Produk UKM', 'Skripsi', 'lec-1', 'lec-2', 'lec-3', 89.00, 'completed', 'Sidang selesai. Nilai kelulusan A. Naskah final telah disahkan perpustakaan.'),
('sch-092', '10119045', 'prd-2024-genap', 'sem-reg-10119045', 'sem-exe-10119045-1', 'Analisis Keamanan Jaringan Menggunakan Intrusion Detection System Berbasis Snort', 'Skripsi', 'lec-4', 'lec-5', 'lec-6', 86.50, 'completed', 'Sidang selesai. Telah menyelesaikan revisi penguji.'),
-- Sidang Terjadwal (Periode Aktif 2025/2026 Genap)
('sch-101', '10120262', 'prd-2025-genap', 'sem-reg-10120262', 'sem-exe-10120262-1', 'Implementasi Algoritma Genetika Dalam Optimasi Penjadwalan Sidang Skripsi Berbasis Matriks', 'Skripsi', 'lec-1', 'lec-2', 'lec-3', 87.50, 'scheduled', 'Draft skripsi lengkap, syarat bebas perpustakaan terverifikasi'),
('sch-102', '10120101', 'prd-2025-genap', 'sem-reg-10120101', 'sem-exe-10120101-1', 'Rancang Bangun Sistem Presensi Mahasiswa Berbasis Pengenalan Wajah dengan CNN', 'Skripsi', 'lec-4', 'lec-5', 'lec-6', 85.00, 'scheduled', 'Membutuhkan proyektor HDMI tambahan'),
('sch-103', '10120150', 'prd-2025-genap', 'sem-reg-10120150', 'sem-exe-10120150-1', 'Analisis Sentimen Opini Publik Pada Platform X Terhadap Pemilu Menggunakan IndoBERT', 'Skripsi', 'lec-2', 'lec-4', 'lec-7', 88.50, 'scheduled', 'Sudah mengumpulkan bukti uji plagiasi Turnitin 12%'),
-- Antrean Sidang (Periode Aktif 2025/2026 Genap)
('sch-201', '10120188', 'prd-2025-genap', 'sem-reg-10120188', 'sem-exe-10120188-1', 'Pengembangan Microservices Architecture Pada E-Commerce Menggunakan Docker & Kubernetes', 'Skripsi', 'lec-1', 'lec-5', 'lec-8', 86.00, 'unassigned', 'Persetujuan pembimbing lengkap'),
('sch-202', '10120204', 'prd-2025-genap', 'sem-reg-10120204', 'sem-exe-10120204-1', 'Klasifikasi Penyakit Daun Padi Menggunakan Arsitektur MobileNetV2 dan Transfer Learning', 'Skripsi', 'lec-3', 'lec-6', 'lec-7', 89.00, 'unassigned', 'Sidang online/hybrid siap'),
('sch-203', '10120340', 'prd-2025-genap', 'sem-reg-10120340', 'sem-exe-10120340-1', 'Sistem Deteksi Intrusi Jaringan Berbasis Deep Learning Menggunakan Dataset CIC-IDS2017', 'Tugas Akhir', 'lec-2', 'lec-4', NULL, 84.00, 'unassigned', 'Perangkat demo switch & router disiapkan di lab'),
('sch-204', '10120095', 'prd-2025-genap', 'sem-reg-10120095', 'sem-exe-10120095-1', 'Implementasi Smart Contract Blockchain Ethereum untuk Verifikasi Ijazah Digital', 'Skripsi', 'lec-6', 'lec-1', NULL, 88.00, 'unassigned', 'Siap uji coba transaksi testnet Sepolia'),
('sch-205', '10120412', 'prd-2025-genap', 'sem-reg-10120412', 'sem-exe-10120412-1', 'Desain Pengalaman Pengguna (UI/UX) Aplikasi Telemedisin Lansia Menggunakan Metode Design Thinking', 'Tugas Akhir', 'lec-5', 'lec-7', NULL, 90.00, 'unassigned', 'Prototype Figma & hasil usability testing lengkap')
ON CONFLICT (id) DO UPDATE SET 
    judul_skripsi = EXCLUDED.judul_skripsi, 
    dosen_penguji3_id = EXCLUDED.dosen_penguji3_id,
    status = EXCLUDED.status,
    periode_akademik_id = EXCLUDED.periode_akademik_id;

-- 9. DATA JADWAL (PENEMPATAN DI MATRIKS - Seminar dan Sidang Terintegrasi, Bebas Bentrok)
-- Catatan: Trigger trg_cek_bentrok_sebelum_simpan akan men-set status pengajuan_sidang menjadi 'scheduled',
-- sehingga untuk arsip 'sch-091' & 'sch-092' kita set ulang status 'completed' setelah insert jadwal.
INSERT INTO jadwal_sidang (id, jenis_kegiatan, pengajuan_id, pelaksanaan_seminar_id, tanggal, slot_waktu_id, ruangan_id, status) VALUES
-- Arsip Sidang Selesai (2025-02-20, dalam periode prd-2024-genap)
('jdw-091', 'sidang', 'sch-091', NULL, '2025-02-20', 'slot-1', 'room-1', 'completed'),
('jdw-092', 'sidang', 'sch-092', NULL, '2025-02-20', 'slot-2', 'room-2', 'completed'),
-- Sidang Terjadwal Periode Aktif (2026-03-02, dalam periode prd-2025-genap, bebas bentrok dosen & ruang)
('jdw-101', 'sidang', 'sch-101', NULL, '2026-03-02', 'slot-1', 'room-1', 'scheduled'),
('jdw-102', 'sidang', 'sch-102', NULL, '2026-03-02', 'slot-1', 'room-2', 'scheduled'),
('jdw-103', 'sidang', 'sch-103', NULL, '2026-03-02', 'slot-2', 'room-1', 'scheduled'),
-- Seminar Terjadwal Periode Aktif (slot-3 agar bebas bentrok lec-2 dengan jdw-103 di slot-2)
('jdw-sem-1', 'seminar', NULL, 'sem-exe-10121001-1', '2026-03-02', 'slot-3', 'room-2', 'scheduled')
ON CONFLICT (id) DO UPDATE SET 
    tanggal = EXCLUDED.tanggal, 
    slot_waktu_id = EXCLUDED.slot_waktu_id, 
    ruangan_id = EXCLUDED.ruangan_id,
    status = EXCLUDED.status;

-- Pastikan status pengajuan_sidang arsip tetap 'completed' (mengoverride efek trigger insert jadwal)
UPDATE pengajuan_sidang
SET status = 'completed', updated_at = CURRENT_TIMESTAMP
WHERE id IN ('sch-091', 'sch-092');

-- 10. DATA PENGGUNA (AKUN OTENTIKASI & RBAC)
-- Password memenuhi syarat: Min 8 karakter, kombinasi huruf besar, kecil, dan simbol
-- Akun dosen dan mahasiswa lainnya telah otomatis dibuat oleh trigger auto-provision.
INSERT INTO pengguna (id, nama, email, password_hash, roles, dosen_id, mahasiswa_nim) VALUES
('usr-lec-lec-1', 'Dian Dharmayanti', 'dian.dharmayanti@email.unikom.ac.id', 'Dosen#2025', ARRAY['dosen', 'admin'], 'lec-1', NULL),
('usr-admin-1', 'Administrator Panitia Sidang', 'admin@simsidang.ac.id', 'Admin#2025', ARRAY['admin'], NULL, NULL)
ON CONFLICT (email) DO UPDATE SET 
    nama = EXCLUDED.nama, 
    password_hash = EXCLUDED.password_hash,
    roles = EXCLUDED.roles,
    dosen_id = EXCLUDED.dosen_id;
