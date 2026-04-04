SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- \restrict NsOdBacekF6vtCkpFQTLiAsfsGM50z0HUCvBIJZxs3seePq4VQPMxowcK1tjZRA

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: custom_oauth_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_credentials; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: accounts_user; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."accounts_user" ("password", "last_login", "is_superuser", "id", "first_name", "last_name", "email", "is_active", "is_staff", "created_at", "updated_at") VALUES
	('pbkdf2_sha256$1200000$k3pJg881ZN21T5c0UoQqPP$VN+o3BkKUI61RYWDqOMNNrDPbaMlrqHHIytnqP00CV0=', NULL, false, 'e5622f77-3384-4bf4-a61d-b3bb7bc3a81f', 'Test', 'User', 'test2@example.com', true, false, '2026-03-02 04:23:50.267797+00', '2026-03-02 04:23:50.267808+00'),
	('pbkdf2_sha256$1200000$2cQvoVrMcdGEk4KP4PRSCn$lHJu5egQqx59vnxikZdOIWPIKixOeS2Ue+r4FgjWjrI=', NULL, false, '30caa21b-dd85-4212-b549-4846c075802a', 'Test', 'User', 'test3@example.com', true, false, '2026-03-02 18:08:18.975265+00', '2026-03-02 18:08:18.975274+00'),
	('pbkdf2_sha256$1200000$Pd3hX8nLDb5nxVwPlQ1VJK$xG1fGUsbGdHCcClkFRIs4nHROzT4H57+V0NgoJQ2waI=', NULL, false, 'eb032f87-0cd0-4330-9664-2bf94b1d9541', 'Steve', 'Jobs2', 'sj2@apple.com', true, false, '2026-03-02 19:16:24.086617+00', '2026-03-02 19:16:24.086623+00'),
	('pbkdf2_sha256$720000$oPVtkSghsiqYl1RcXf18rR$QReDeOPTgUNSIKWD6LqBkaE3HzKog2ZEaZCT73KM2Bw=', NULL, false, '0bf0e78f-1fe9-4e86-99de-da0eee6bbf43', 'Anna', 'Lee', 'a1@test.com', true, false, '2026-03-07 02:17:37.16302+00', '2026-03-07 02:17:37.163041+00'),
	('pbkdf2_sha256$720000$8S1KZ22aoz0VfIGyNdcYFc$xZosGdMPG4ZLfeu5xn2TYSDDCLX8h3Xdf+CEIlfSOTM=', NULL, false, 'e4507c6b-af7d-4819-89c8-a8be64c6abb8', 'Jensen', 'Huang', 'organizer1@test.com', true, false, '2026-03-07 02:29:52.178027+00', '2026-03-07 02:29:52.178038+00'),
	('pbkdf2_sha256$720000$XRLS6bn3Wqf08DLNKQ9PHj$yACo5PTFMRs89UgeMueR6Z/ODVcclJ5vhkwwTCNY2+Q=', NULL, false, '639fa48d-d230-467f-a9c9-5187562fe1a2', 'asc', 'sa', 'test@gmail.com', true, false, '2026-03-11 21:11:16.540752+00', '2026-03-11 21:11:16.540802+00'),
	('pbkdf2_sha256$720000$x2H5VovS4rzOIHVLeUJChO$j+eZaPFFC13k68Wy5Vud5C7Hh5H+yzgLDlVR8NWPHiw=', NULL, false, '64e30220-b86c-4042-b8e3-c1db7c6360ce', 'why', 'not', 'hello0@gmail.com', true, false, '2026-03-11 21:16:55.489325+00', '2026-03-11 21:16:55.489387+00'),
	('pbkdf2_sha256$720000$DnWvO6Ocm4cnLp8oGgypOh$Ux+3k6a+4hBcxSSJ1KcE5uHjfnCe1lTAlOVoQqjxL0c=', NULL, false, 'ced14d32-15dc-4607-85d8-80254ccaf17e', 'Steve', 'Jobs', 'sj@apple.com', true, false, '2026-03-02 18:11:44.609526+00', '2026-03-02 18:11:44.609531+00'),
	('pbkdf2_sha256$720000$ER9Pd8F6FwMQRaLqmvdOtl$XHZ47GTB5maKqRIliKcIwe6jt468M+VA79uLofosCiY=', NULL, false, '30bf8e3e-f019-43eb-bf62-8e1c017b67b9', 'Owen', 'Test', 'onskys005@gmail.com', true, false, '2026-03-15 22:20:43.972445+00', '2026-03-15 22:20:43.972457+00'),
	('pbkdf2_sha256$720000$ihQ702u4te7AEMsyKAxNE7$hu1BrjBATdve6npjMLYaTMCeOISO6g/UdFo14uXAbYM=', '2026-03-16 22:40:19.797627+00', true, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c', '', '', 'owen.semersky@sjsu.edu', true, true, '2026-03-07 01:20:38.455838+00', '2026-03-07 01:22:31.476473+00'),
	('pbkdf2_sha256$720000$6xXR7Ut4yo5scAEqbDywxi$LRaUpH/SRP0LvZTVmagMB0wNK/73hyqdbkC4lDc1Iv0=', NULL, false, '3701446d-1727-4296-9442-5a182a9face1', 'Vicki', 'Liang', 'vicki.liang@sjsu.edu', true, false, '2026-03-17 06:09:15.293041+00', '2026-03-17 06:09:15.29306+00'),
	('pbkdf2_sha256$720000$9BNV3tljpbgNvzy8PG7wg0$WhKe60/XmQvTsbT4nxCEJiTbLMaA1ng8pS+TtAX0/cc=', NULL, false, 'c0aff1c4-be67-4f51-aeb8-24b7e1938165', 'Event', 'Creation', 'eventcreation@gmail.com', true, false, '2026-03-08 23:07:35.470834+00', '2026-03-08 23:09:34.412925+00'),
	('pbkdf2_sha256$720000$PStzmzycGH4YXl5KEFnaTr$XaSqJ5DwKIXgJv3GbsHwNdsABu5oBFf61MWGIehZb+4=', '2026-03-17 20:50:55.650125+00', true, '9aaa4c0c-1e06-4f78-8c8b-8c0e7e6b4339', '', '', 'alfredo.perry@sjsu.edu', true, true, '2026-03-02 18:13:32.919141+00', '2026-03-02 18:13:32.919147+00'),
	('pbkdf2_sha256$720000$HffeF02muana0oj94QkXCi$FMhdYO2xzNVVu6Hc+PRq2McYQDeidsPB+oavVQN6ME4=', NULL, false, 'a813d034-7a4d-4526-a36e-35c35d53fe8d', 'Meow Meow', 'Face', 'meow@gmail.com', true, false, '2026-03-22 19:49:27.754642+00', '2026-03-22 19:49:27.754654+00'),
	('pbkdf2_sha256$720000$ibPuBtpUq7IIVYdudDOgtO$reA5h807cJAXpmPL+Ziz6ROz32MsRNRKW7ZhyZTBMMM=', '2026-03-22 20:30:46.816302+00', false, 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 'good', 'now', 'yes2026@gmail.com', true, false, '2026-03-11 21:19:52.216506+00', '2026-03-11 21:19:52.216576+00'),
	('pbkdf2_sha256$720000$dgTCqM8vB0acHbQOiiryIs$QoCdaJOEawWnYjOq+ex/ldiDitjMIUFhsrESWJsa/AQ=', NULL, false, 'f2b05671-2c1a-4642-979a-24debb5a42b1', 'Test', 'OneEvent', 'eventone@random.com', true, false, '2026-03-23 03:17:25.82697+00', '2026-03-23 03:17:25.826985+00'),
	('pbkdf2_sha256$720000$BYUDwcd0BFHsVBfa0DEm90$j3AtJlXUdg0oAqJGFbO4z4wkB8pqUHIKHBECkR0bsnY=', NULL, false, 'dec48ddc-61e5-4abd-a3b4-461e6c1e9f33', 'Error', 'Test', 'errortest@random.com', true, false, '2026-03-23 04:05:19.149414+00', '2026-03-23 04:05:19.149426+00'),
	('pbkdf2_sha256$720000$EoyOKxBCrpFlbN44kAgbVG$vOxPOc+3rUr/uHRT0Ftz1uyZtlC/EKLVrNmtpcF6sl8=', NULL, false, '81c48f80-bbeb-44f4-9348-94771350575c', 'Organizer', 'Test', 'orgtest@random.com', true, false, '2026-03-30 05:37:10.785684+00', '2026-03-30 05:37:10.785697+00');


--
-- Data for Name: accounts_organizer; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."accounts_organizer" ("company", "website", "created_at", "updated_at", "user_id") VALUES
	('apple', 'https://www.apple.com', '2026-03-02 18:11:44.672324+00', '2026-03-02 18:11:44.672331+00', 'ced14d32-15dc-4607-85d8-80254ccaf17e'),
	('apple2', 'https://www.apple.com', '2026-03-02 19:16:24.158341+00', '2026-03-02 19:16:24.158508+00', 'eb032f87-0cd0-4330-9664-2bf94b1d9541'),
	('Nvidia', 'https://nvidia.com', '2026-03-07 02:29:52.245373+00', '2026-03-07 02:29:52.245383+00', 'e4507c6b-af7d-4819-89c8-a8be64c6abb8'),
	('CMPE', 'http://www.test.com', '2026-03-11 21:19:52.462257+00', '2026-03-11 21:19:52.462269+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5');


--
-- Data for Name: auth_group; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounts_user_groups; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: django_content_type; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."django_content_type" ("id", "app_label", "model") VALUES
	(1, 'admin', 'logentry'),
	(2, 'auth', 'group'),
	(3, 'auth', 'permission'),
	(4, 'contenttypes', 'contenttype'),
	(5, 'sessions', 'session'),
	(6, 'accounts', 'organizer'),
	(7, 'accounts', 'user'),
	(8, 'events', 'event'),
	(9, 'events', 'ticket'),
	(10, 'events', 'location');


--
-- Data for Name: auth_permission; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."auth_permission" ("id", "name", "content_type_id", "codename") VALUES
	(1, 'Can add log entry', 1, 'add_logentry'),
	(2, 'Can change log entry', 1, 'change_logentry'),
	(3, 'Can delete log entry', 1, 'delete_logentry'),
	(4, 'Can view log entry', 1, 'view_logentry'),
	(5, 'Can add permission', 3, 'add_permission'),
	(6, 'Can change permission', 3, 'change_permission'),
	(7, 'Can delete permission', 3, 'delete_permission'),
	(8, 'Can view permission', 3, 'view_permission'),
	(9, 'Can add group', 2, 'add_group'),
	(10, 'Can change group', 2, 'change_group'),
	(11, 'Can delete group', 2, 'delete_group'),
	(12, 'Can view group', 2, 'view_group'),
	(13, 'Can add content type', 4, 'add_contenttype'),
	(14, 'Can change content type', 4, 'change_contenttype'),
	(15, 'Can delete content type', 4, 'delete_contenttype'),
	(16, 'Can view content type', 4, 'view_contenttype'),
	(17, 'Can add session', 5, 'add_session'),
	(18, 'Can change session', 5, 'change_session'),
	(19, 'Can delete session', 5, 'delete_session'),
	(20, 'Can view session', 5, 'view_session'),
	(21, 'Can add user', 7, 'add_user'),
	(22, 'Can change user', 7, 'change_user'),
	(23, 'Can delete user', 7, 'delete_user'),
	(24, 'Can view user', 7, 'view_user'),
	(25, 'Can add organizer', 6, 'add_organizer'),
	(26, 'Can change organizer', 6, 'change_organizer'),
	(27, 'Can delete organizer', 6, 'delete_organizer'),
	(28, 'Can view organizer', 6, 'view_organizer'),
	(29, 'Can add event', 8, 'add_event'),
	(30, 'Can change event', 8, 'change_event'),
	(31, 'Can delete event', 8, 'delete_event'),
	(32, 'Can view event', 8, 'view_event'),
	(33, 'Can add ticket', 9, 'add_ticket'),
	(34, 'Can change ticket', 9, 'change_ticket'),
	(35, 'Can delete ticket', 9, 'delete_ticket'),
	(36, 'Can view ticket', 9, 'view_ticket'),
	(37, 'Can add location', 10, 'add_location'),
	(38, 'Can change location', 10, 'change_location'),
	(39, 'Can delete location', 10, 'delete_location'),
	(40, 'Can view location', 10, 'view_location');


--
-- Data for Name: accounts_user_user_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: auth_group_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: django_admin_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."django_admin_log" ("id", "action_time", "object_id", "object_repr", "action_flag", "change_message", "content_type_id", "user_id") VALUES
	(1, '2026-03-07 01:22:31.587398+00', '5425e899-4a4c-4ffd-a3e6-ea2750831b7c', 'owen.semersky@sjsu.edu', 2, '[{"changed": {"fields": ["Email"]}}]', 7, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c'),
	(2, '2026-03-07 05:12:17.996842+00', '2', 'Event: Celebrate Bob''s 236th Birthday at time 2026-03-30 12:00:00+00:00. Organizer is owen.semersky@sjsu.edu.', 1, '[{"added": {}}]', 8, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c'),
	(3, '2026-03-07 05:14:59.760055+00', '1', 'Ticket object (1)', 1, '[{"added": {}}]', 9, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c'),
	(4, '2026-03-08 23:07:35.504064+00', 'c0aff1c4-be67-4f51-aeb8-24b7e1938165', 'eventcreation@gmail.com', 1, '[{"added": {}}]', 7, '9aaa4c0c-1e06-4f78-8c8b-8c0e7e6b4339'),
	(5, '2026-03-08 23:09:34.461627+00', 'c0aff1c4-be67-4f51-aeb8-24b7e1938165', 'eventcreation@gmail.com', 2, '[{"changed": {"fields": ["password"]}}]', 7, '9aaa4c0c-1e06-4f78-8c8b-8c0e7e6b4339'),
	(6, '2026-03-14 00:42:07.825029+00', '4', 'Ticket object (4)', 1, '[{"added": {}}]', 9, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c'),
	(7, '2026-03-17 00:11:06.828014+00', '2', 'Dan''s 25th birthday ORGANIZED BY owen.semersky@sjsu.edu', 2, '[]', 8, '9aaa4c0c-1e06-4f78-8c8b-8c0e7e6b4339');


--
-- Data for Name: django_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."django_migrations" ("id", "app", "name", "applied") VALUES
	(1, 'contenttypes', '0001_initial', '2026-03-02 03:02:03.029511+00'),
	(2, 'contenttypes', '0002_remove_content_type_name', '2026-03-02 03:02:03.243692+00'),
	(3, 'auth', '0001_initial', '2026-03-02 03:02:03.849508+00'),
	(4, 'auth', '0002_alter_permission_name_max_length', '2026-03-02 03:02:03.948458+00'),
	(5, 'auth', '0003_alter_user_email_max_length', '2026-03-02 03:02:04.01235+00'),
	(6, 'auth', '0004_alter_user_username_opts', '2026-03-02 03:02:04.108656+00'),
	(7, 'auth', '0005_alter_user_last_login_null', '2026-03-02 03:02:04.204004+00'),
	(8, 'auth', '0006_require_contenttypes_0002', '2026-03-02 03:02:04.294765+00'),
	(9, 'auth', '0007_alter_validators_add_error_messages', '2026-03-02 03:02:04.392784+00'),
	(10, 'auth', '0008_alter_user_username_max_length', '2026-03-02 03:02:04.493103+00'),
	(11, 'auth', '0009_alter_user_last_name_max_length', '2026-03-02 03:02:04.584439+00'),
	(12, 'auth', '0010_alter_group_name_max_length', '2026-03-02 03:02:04.739729+00'),
	(13, 'auth', '0011_update_proxy_permissions', '2026-03-02 03:02:04.810099+00'),
	(14, 'auth', '0012_alter_user_first_name_max_length', '2026-03-02 03:02:04.902393+00'),
	(15, 'accounts', '0001_initial', '2026-03-02 03:02:05.670838+00'),
	(16, 'admin', '0001_initial', '2026-03-02 03:02:05.949272+00'),
	(17, 'admin', '0002_logentry_remove_auto_add', '2026-03-02 03:02:05.993429+00'),
	(18, 'admin', '0003_logentry_add_action_flag_choices', '2026-03-02 03:02:06.099188+00'),
	(19, 'sessions', '0001_initial', '2026-03-02 03:02:06.352256+00'),
	(20, 'accounts', '0002_remove_organizer_id_remove_user_user_type_and_more', '2026-03-07 01:56:45.618198+00'),
	(21, 'events', '0001_initial', '2026-03-07 04:46:43.369556+00'),
	(22, 'events', '0002_rename_org_id_event_org_rename_event_id_ticket_event_and_more', '2026-03-07 05:03:39.805517+00'),
	(23, 'events', '0003_rename_org_event_organizer', '2026-03-07 05:11:53.619238+00'),
	(24, 'accounts', '0002_alter_organizer_id', '2026-03-11 19:20:45.408129+00'),
	(25, 'accounts', '0003_remove_organizer_id_remove_user_user_type_and_more', '2026-03-11 19:23:49.609746+00'),
	(26, 'events', '0004_location_remove_ticket_unique_ticket_and_more', '2026-03-17 00:04:20.201477+00'),
	(27, 'events', '0005_remove_event_location', '2026-03-17 00:07:08.843484+00'),
	(28, 'events', '0006_rename_location_fk_event_location', '2026-03-17 00:10:06.223873+00'),
	(29, 'events', '0004_remove_ticket_unique_ticket_ticket_reminder_sent_and_more', '2026-03-17 05:47:27.338259+00'),
	(30, 'events', '0007_remove_location_country_location_zipcode', '2026-03-22 20:28:46.209864+00'),
	(31, 'events', '0008_merge_20260322_2055', '2026-03-22 20:55:32.607907+00'),
	(32, 'events', '0007_merge_20260327_1527', '2026-03-30 04:42:30.695053+00'),
	(33, 'events', '0009_merge_20260330_0442', '2026-03-30 04:42:30.85936+00');


--
-- Data for Name: django_session; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."django_session" ("session_key", "session_data", "expire_date") VALUES
	('99m2tuzuqjdu9ez4r70jxzc1iswvk8vt', '.eJxVzDsOwjAQRdG9uCaWZ_yJTUnPGqKxPUMCKJHyqRB7h0gpoH73vJfqaFv7blt47oaqzso79BxTahy50jiR2pDl0DBh6020kNuiTr8sU3nwuNt6p_E26TKN6zxkvSf6WBd9nSo_L0f7d9DT0n81STKChCgBUqoSjFiEIhBtQhsLcIVUo88xE2GRkIJhaQHEW8M2q_cH-2RBTw:1w2Gbj:LoHEEEUSviNfFGPtFGt2-tytga4dALoYnp90MlgaXLI', '2026-03-30 22:40:19.84008+00'),
	('uedv83ht5fri7jf50b2dijcuc7rj4f90', '.eJxVjTsOwjAQRO_imli248-akp4zRLvrNQmgRMqnQtwdIqWAZpp5b-alOtzWvtsWmbuhqLPKiOjZcGPFxMbXBA0w0DeMJInk2zar069GyA8Zd7fccbxNmqdxnQfSO6KPdtHXqcjzcrB_Az0u_f5sLJJkikZCDiVakeCYIYJL6ACKzYEphVpDSJAAU6zF11xKdkxo1PsDHXRBog:1w2bNP:fW6pQVUqqRF_yJxS4MG0wrSaDnHZRbToCFAHMhSvTsI', '2026-03-31 20:50:55.68613+00'),
	('lbyll4f4rnnmkhssjeuydzt87qutwcfd', '.eJxVjDsOwyAQBe9CHRCwwELK9DmDtbAQ5yNb8qeKcvfYkoukec3MvLfoaF36bp3r1N1ZnEVLtThrUOaEKF31XkYwVsaARROlbbw4_WaZyrMOe8sPGm6jKuOwTPesdkUddFbXkevrcrh_Bz3N_VZHNJaAnbfRmeZrAF8SM1odos2JXaAKTQNgiKECFIqZNRrdsCXro_h8AZWlP-E:1w4PRe:E9t30s-NDe5Y70qaEZERd9dp4Cn2YWVkZVyC_rkEU7M', '2026-04-05 20:30:46.961959+00');


--
-- Data for Name: events_location; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."events_location" ("id", "address", "city", "state", "title", "zipcode") VALUES
	(1, 'NONE', 'NONE', 'NONE', 'Online', ''),
	(2, '1 Washington Sq', 'San Jose', 'CA', 'SJSU Student Union', '95192'),
	(3, '4713 what is this', 'san jose', 'california', 'helton hotel', '95159'),
	(4, 'shadowcrest way', 'san jose', 'califonia', 'holeta genet', '95125'),
	(5, '1800 evans lane', 'san jose', 'CA', 'anywhere', '95155'),
	(6, '1110 what is this', 'san franscisco', 'CA', 'SJSU event hub', '95159'),
	(7, '112 s 4th streetj', 'san jose', 'CA', 'SJSU', '94123'),
	(8, '1678 wencheter', 'san jose', 'CA', 'inpeerson', '95125'),
	(9, '1600 lak thao', 'San Fransico', 'CA', 'San Francisco', '95125');


--
-- Data for Name: events_event; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."events_event" ("event_id", "title", "description", "datetime", "capacity", "created_at", "organizer_id", "location_id") VALUES
	(4, 'API Event', 'Spring recruiting event', '2026-03-15 18:30:00+00', 150, '2026-03-08 23:26:35.290228+00', 'ced14d32-15dc-4607-85d8-80254ccaf17e', NULL),
	(6, 'dckbscjb', 'scbjshcjcbs', '2026-03-12 01:03:00+00', 25, '2026-03-11 21:36:16.697547+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', NULL),
	(2, 'Dan''s 25th birthday', 'Younger than Alice', '2026-03-30 12:00:00+00', 100, '2026-03-07 05:12:17.951477+00', '5425e899-4a4c-4ffd-a3e6-ea2750831b7c', NULL),
	(7, 'AI Networking Night', 'Meet other students and professionals.', '2026-03-22 22:30:00+00', 25, '2026-03-22 21:10:58.355087+00', 'ced14d32-15dc-4607-85d8-80254ccaf17e', NULL),
	(8, 'hjvghjjvjhv', 'iugiugugiugigi', '2026-03-22 22:33:00+00', 25, '2026-03-22 21:14:11.525243+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 1),
	(9, 'AI Networking Night', 'Meet other students and professionals.', '2026-03-22 22:30:00+00', 25, '2026-03-22 21:15:51.694192+00', 'ced14d32-15dc-4607-85d8-80254ccaf17e', 2),
	(11, 'Ai networking', 'please work this time im tired already', '2026-03-23 07:30:00+00', 25, '2026-03-23 01:23:13.283325+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 3),
	(12, 'please work', 'hello therer', '2026-03-23 01:43:00+00', 25, '2026-03-23 01:24:14.21051+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 4),
	(14, 'AI Networking Skill', 'its a test event', '2026-03-24 01:00:00+00', 25, '2026-03-23 01:42:00.686742+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 6),
	(16, 'CMPE 202', 'its a test event', '2026-03-29 03:20:00+00', 25, '2026-03-28 03:01:01.857443+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 8),
	(17, 'Career Event', 'meet new people', '2026-04-03 03:57:00+00', 25, '2026-04-02 03:39:17.948184+00', 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', 9);


--
-- Data for Name: events_ticket; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."events_ticket" ("ticket_id", "created_at", "event_id", "user_id", "reminder_sent") VALUES
	(1, '2026-03-07 05:14:59.716814+00', 2, 'e5622f77-3384-4bf4-a61d-b3bb7bc3a81f', false),
	(4, '2026-03-14 00:42:07.789376+00', 2, '5425e899-4a4c-4ffd-a3e6-ea2750831b7c', false),
	(50, '2026-03-28 03:54:26.952466+00', 14, 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', false),
	(51, '2026-04-02 03:40:29.318847+00', 17, 'f9ec4217-b977-4e55-8312-867c0aa9c0a5', false);


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 1, false);


--
-- Name: accounts_user_groups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."accounts_user_groups_id_seq"', 1, false);


--
-- Name: accounts_user_user_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."accounts_user_user_permissions_id_seq"', 1, false);


--
-- Name: auth_group_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."auth_group_id_seq"', 1, false);


--
-- Name: auth_group_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."auth_group_permissions_id_seq"', 1, false);


--
-- Name: auth_permission_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."auth_permission_id_seq"', 40, true);


--
-- Name: django_admin_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."django_admin_log_id_seq"', 7, true);


--
-- Name: django_content_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."django_content_type_id_seq"', 10, true);


--
-- Name: django_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."django_migrations_id_seq"', 33, true);


--
-- Name: events_event_event_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."events_event_event_id_seq"', 17, true);


--
-- Name: events_location_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."events_location_id_seq"', 9, true);


--
-- Name: events_ticket_ticket_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."events_ticket_ticket_id_seq"', 51, true);


--
-- PostgreSQL database dump complete
--

-- \unrestrict NsOdBacekF6vtCkpFQTLiAsfsGM50z0HUCvBIJZxs3seePq4VQPMxowcK1tjZRA

RESET ALL;
