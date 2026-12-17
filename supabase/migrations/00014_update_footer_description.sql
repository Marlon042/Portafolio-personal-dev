update translations
set value = case language
  when 'es' then 'Estudiante de Ingeniería en Sistemas de la UNA con experiencia e interés en desarrollo web y soporte técnico. Enfocado en analizar problemas y ofrecer soluciones prácticas para computadoras, software y dispositivos móviles.'
  when 'en' then 'Systems Engineering student at UNA with experience and an interest in web development and technical support. Focused on analyzing problems and providing practical solutions for computers, software, and mobile devices.'
  when 'fr' then 'Étudiant en ingénierie des systèmes à l''UNA, avec de l''expérience et un intérêt pour le développement web et le support technique. Axé sur l''analyse des problèmes et la recherche de solutions pratiques pour les ordinateurs, les logiciels et les appareils mobiles.'
  when 'de' then 'Student der Systems Engineering an der UNA mit Erfahrung und Interesse an Webentwicklung und technischem Support. Darauf fokussiert, Probleme zu analysieren und praktische Lösungen für Computer, Software und Mobilgeräte anzubieten.'
  when 'ru' then 'Студент факультета системной инженерии UNA, интересующийся веб-разработкой и технической поддержкой. Сосредоточен на анализе проблем и поиске практических решений для компьютеров, программного обеспечения и мобильных устройств.'
  else value
end
where key = 'footer.description'
  and language in ('es', 'en', 'fr', 'de', 'ru');
