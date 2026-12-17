insert into translations (key, language, value) values
  ('studyPlan.title', 'es', 'Mi camino en Ingeniería en Sistemas'),
  ('studyPlan.description', 'es', 'Actualmente estudio Ingeniería en Sistemas. Consulta el plan de estudios de la carrera y conoce las áreas de formación que forman parte de este recorrido.'),
  ('studyPlan.link', 'es', 'Descargar plan de estudios (PDF)'),
  ('studyPlan.title', 'en', 'My Information Systems Engineering journey'),
  ('studyPlan.description', 'en', 'I am currently studying Information Systems Engineering at UNA. View the degree curriculum and learn about the areas of study covered in the program.'),
  ('studyPlan.link', 'en', 'Download study plan (PDF)'),
  ('studyPlan.title', 'fr', 'Mon parcours en ingénierie des systèmes d''information'),
  ('studyPlan.description', 'fr', 'J''étudie actuellement l''ingénierie des systèmes d''information à l''UNA. Consultez le programme d''études et découvrez les domaines de formation de ce cursus.'),
  ('studyPlan.link', 'fr', 'Télécharger le programme d''études (PDF)'),
  ('studyPlan.title', 'de', 'Mein Weg im Informationssystemingenieurwesen'),
  ('studyPlan.description', 'de', 'Ich studiere derzeit Informationssystemingenieurwesen an der UNA. Informiere dich über den Studienplan und die Fachgebiete des Studiengangs.'),
  ('studyPlan.link', 'de', 'Studienplan herunterladen (PDF)'),
  ('studyPlan.title', 'ru', 'Мой путь в области информационных систем'),
  ('studyPlan.description', 'ru', 'Сейчас я изучаю информационные системы в UNA. Ознакомьтесь с учебным планом и направлениями подготовки по этой специальности.'),
  ('studyPlan.link', 'ru', 'Скачать учебный план (PDF)')
on conflict (key, language) do update
set value = excluded.value;
