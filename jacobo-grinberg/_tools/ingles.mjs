// Edición en inglés: las ocho salas en una página. [estado, texto, fuentes]
export const INGLES = {
  id: 'en', nombre: 'English', figura: 'nombre', idioma: 'en',
  title: 'Jacobo Grinberg: life, syntergic theory and disappearance',
  desc: 'Who Jacobo Grinberg was, what his syntergic theory claims, what happened when others repeated his 1994 experiment, and what is known about his disappearance.',
  h1: 'Jacobo Grinberg tried to measure how we make reality',
  intro: 'He was a Mexican neurophysiologist who studied brains with electrodes and shamans with equal seriousness. In December 1994, four days before turning 48, he disappeared.',
  estados: { 1: 'On record', 2: 'His claim', 3: 'Told, not proven', 4: 'Unknown' },
  partes: [
    ['How to read this', ['n:Facts, theories and legends about him circulate in the same tone. Here every statement carries a mark that says how firm it is. “On record” means that at least one of our sources states it and we found none that contradicts it.']],
    ['Life', [
      [1, 'Born in Mexico City on 12 December 1946, to a Jewish family of European origin.', ['psi', 'wes']],
      [1, 'A brain tumour killed his mother when he was about twelve. He decided to study the human mind.', ['wes', 'inf']],
      [1, 'In 1963 he spent a year on a kibbutz in Israel, where he met Lizette Arditti, his first wife. He later studied psychology at UNAM, the National Autonomous University of Mexico.', ['wes']],
      [1, 'In 1970 he went to New York to study psychophysiology in the laboratory of E. Roy John.', ['wen', 'wes']],
      [1, 'Between 1973 and 1976 he published on the caudate nucleus, learning, sleep and memory in standard scientific journals.', ['cau', 'cor', 'per', 'sue', 'ret']],
      [1, 'He founded psychophysiology laboratories at Universidad Anáhuac and UNAM and, in 1987, INPEC, a national institute for the study of consciousness.', ['wes', 'psi']],
      [4, 'Where he earned his doctorate. Most sources say New York, yet his own bibliography lists a 1987 doctoral thesis at UNAM.', []]]],
    ['The syntergic theory', [
      [2, 'Space is not empty. It has a basic structure, the lattice, and every point of it holds information about the whole.', ['jor']],
      [2, 'The activity of neurons distorts that structure. All the distortions add up to one large, complex shape: the neuronal field.', ['psi']],
      [2, 'Experience appears where the neuronal field meets the lattice. We do not receive a picture of the outside world. We take part in making it.', ['psi', 'jor']],
      [1, 'He named the theory in a 1981 journal article. “Syntergy” joins synthesis and energy.', ['con', 'psi']],
      [1, 'Present-day neuroscience does describe perception as construction: in one influential model, higher visual areas send predictions and lower ones return only the error.', ['rao']],
      'n:That the brain builds its version of the world does not mean that it bends space itself. The theory borrows words from physics without the equations that would let anyone test it, and it never says which result would prove it wrong.',
      [1, 'Others have compared it with David Bohm’s implicate order and Karl Pribram’s holographic brain.', ['psi', 'jor']]]],
    ['The transferred potential', [
      [2, 'In 1987, with J. Ramos, he reported that the brain patterns of two people grew more alike during sessions of “direct communication” with no speech, sight or touch.', ['com']],
      [1, 'In the 1994 experiment, seven pairs meditated together for twenty minutes. Each person then entered a Faraday chamber, more than 14 metres from the other. One of them saw flashes of light at random moments.', ['psi', 'phy']],
      [2, 'In about one case in four, the person who saw no flashes showed brain activity similar to their partner’s.', ['psi']],
      [1, 'No image or thought was passed on, although participants felt that the interaction had worked.', ['tha']],
      [1, '2001: May and colleagues argued that the 1994 analysis broke assumptions of the statistical test and inflated the effect. Sabell and colleagues did not confirm it.', ['amb']],
      [1, '2003: Wackermann and colleagues, in shielded rooms, reported departures from the reference in most non-stimulated subjects, and no known mechanism.', ['wac']],
      [1, '2004: Standish and colleagues tested 60 people and 5 were positive. Four pairs came back and one repeated the effect. Radin reported a small correlation in 13 pairs.', ['sta', 'rad']],
      [1, '2005: Richards and colleagues reported changes with brain imaging. One person repeated them.', ['ric']],
      [1, '2008: Ambach repeated the Wackermann design with 17 pairs, found that the usual way of sampling exaggerated effects, corrected it, and nothing was left beyond chance.', ['amb']],
      [1, '2015: Giroldini and colleagues saw nothing in the isolated partner with standard averaging, and a weak response with a new algorithm. In 2019 a classifier told stimulus from no stimulus in those data 50.74% of the time.', ['gir', 'bil']],
      'n:From what we read, the effect has not been demonstrated. It was not a foolish experiment. The question could be answered, which is why someone was able to answer it.']],
    ['Pachita and the shamans', [
      [1, 'Bárbara Guerrero, known as Pachita, was a Mexican healer who performed what is called psychic surgery. Grinberg followed her work for about a year.', ['wes']],
      [3, 'As he told it, she operated by invoking Cuauhtémoc, the last Mexica ruler to resist the Spanish siege.', ['inf']],
      [1, 'Between 1987 and 1990 he published the seven volumes of <cite lang="es">Los chamanes de México</cite>.', ['wes']],
      [4, 'What happened in those sessions. Accounts remain, but no clinical records that we could consult.', []],
      'n:His descriptions are testimony, not medical evidence. No psychic surgery replaces treatment.']],
    ['The books', [
      [1, 'He published more than forty titles between 1975 and 1994, nearly all in Spanish. <cite>Creation of Experience</cite> appeared in English and one volume appeared in French.', ['wes', 'ola']],
      [1, 'Since 2024 Penguin Random House has been reissuing his work in Spanish.', ['wes', 'prh']],
      'n:If you read Spanish, start with <cite lang="es">Pachita</cite> for the story or <cite lang="es">La teoría sintérgica</cite> for the ideas. The <a href="../biblioteca/" hreflang="es">library room</a> lists every title we could find.']],
    ['The disappearance', [
      [1, 'He often travelled without notice, so at first nobody was alarmed.', ['wes', 'wen']],
      [3, 'On 5 December 1994 he went to the theatre with his family. They agreed to meet on the 12th, his birthday. He never arrived.', ['inf']],
      [1, 'His family went to the authorities in May 1995. The case was closed in 1996 without an explanation.', ['wes', 'inf']],
      [4, 'Who saw him on 8 December, the date usually given for his disappearance. We found no named witness.', []],
      [3, 'Press accounts have proposed a personal conflict, a kidnapping, a planned escape and another plane of existence. None has been proven.', ['uni', 'inf']],
      'n:Some versions accuse named people. We found no conviction, so we do not repeat them. Nor do we write that he died: that is not on record.']],
    ['What remains', [
      [1, 'The documentary <cite lang="es">El secreto del doctor Grinberg</cite> (2020), by Ida Cuéllar, gathers relatives, colleagues and the detective on the case.', ['uni', 'inf']],
      [1, 'Universities in Mexico and abroad have paid little attention to his ideas, and there is no critical edition of his main books.', ['psi']],
      [1, 'The series <cite>Undone</cite> uses a fictional version of his disappearance.', ['wen']],
      'n:You can doubt every word about the lattice and still owe him something. He took an enormous question into a Mexican laboratory, wired it up and published the result so that others could check it. They did.']]
  ],
  cierre: 'The interactive rooms, the two-phone experiment and the full library are in Spanish. This page covers their content in English.'
};
