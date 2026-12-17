update translations
set value = case language
  when 'es' then 'Estudiante de Ingeniería en Sistemas de Información de la UNA, apasionado por la tecnología y con experiencia e interés en desarrollo fullstack y soporte técnico. Me gusta enfocarme en analizar problemas y ofrecer soluciones prácticas para computadoras, software y dispositivos móviles.'
  when 'en' then 'Information Systems Engineering student at UNA, passionate about technology, with experience and an interest in full-stack development and technical support. I enjoy analyzing problems and providing practical solutions for computers, software, and mobile devices.'
  when 'fr' then 'Étudiant en ingénierie des systèmes d''information à l''UNA, passionné par la technologie, avec de l''expérience et un intérêt pour le développement full-stack et le support technique. J''aime analyser les problèmes et proposer des solutions pratiques pour les ordinateurs, les logiciels et les appareils mobiles.'
  when 'de' then 'Student der Information Systems Engineering an der UNA, begeistert von Technologie und mit Erfahrung sowie Interesse an Full-Stack-Entwicklung und technischem Support. Ich analysiere gerne Probleme und biete praktische Lösungen für Computer, Software und Mobilgeräte.'
  when 'ru' then 'Студент факультета информационных систем UNA, увлеченный технологиями, с опытом и интересом к fullstack-разработке и технической поддержке. Мне нравится анализировать проблемы и предлагать практические решения для компьютеров, программного обеспечения и мобильных устройств.'
  else value
end
where key = 'footer.description'
  and language in ('es', 'en', 'fr', 'de', 'ru');
