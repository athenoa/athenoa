// The Terms of Participation and the Frequently Asked Questions (Maria, 5 December 2026).
// The terms are the Academy's own document «Όροι και Προϋποθέσεις Συμμετοχής», linked from the old Google
// registration form (Drive document 1m6XXGDETlNk3XZjwZVDi3etmkviObX6n), in its words. Changes from it: the
// spelling «την/στην»; the first four months named for ΟΔΥΣΣΕΙΑ only, since Εὖ Ζῆν starts in December; the
// lists set as lists; «ανά τετράμηνο» taken out of section 6 (not offered); the 14-day right of withdrawal added to
// section 6 and section 8 written out in full (Maria, 5 December 2026: "please include it", "write comprehensive
// to fill in the gaps"); the same cancellation terms for members (Athena, 5 December 2026).
// The English is a translation; the Greek prevails.
// The FAQ answers with what the site and the registration form say, and Maria's answers (5 December 2026: late
// joining, no prior knowledge needed).
import type { MainLocale } from '../lib/locale';

export interface LegalSection {
  id: string;
  title: string;
  html: string;
}
export interface FaqItem {
  q: string;
  /** the pages that show this question too, besides /faq/ (Maria, 5 December 2026) */
  on?: ('course' | 'membership')[];
  /** HTML */
  a: string;
}

const mail = '<a href="mailto:philathenea@athenoa.academy">philathenea@athenoa.academy</a>';
const tel = '<a href="tel:+306906068444">6906068444</a>';

export const terms: Record<MainLocale, { title: string; description: string; kicker: string; intro: string; note?: string; sections: LegalSection[] }> = {
  el: {
    kicker: 'ΑΘΕΝΟΑ Α.Μ.Κ.Ε.',
    title: 'Όροι και Προϋποθέσεις Συμμετοχής',
    description: 'Οι Όροι και οι Προϋποθέσεις συμμετοχής στα μαθήματα, τα σεμινάρια και τους Κύκλους Σπουδών της Ακαδημίας ΑΘΕΝΟΑ.',
    intro:
      'Η συμμετοχή στα μαθήματα, τα σεμινάρια και τους Κύκλους Σπουδών της ΑΘΕΝΟΑ Α.Μ.Κ.Ε προϋποθέτει την αποδοχή των ακόλουθων όρων και προϋποθέσεων.',
    sections: [
      {
        id: 'ygeia',
        title: '1. Υγεία και προσωπική ευθύνη',
        html: `<p>Η ενασχόληση με την πνευματικότητα και η συμμετοχή σε διαλογιστικές ή ενεργειακές ασκήσεις ενδέχεται να μην ενδείκνυνται για άτομα με σοβαρές ψυχικές, νευρολογικές, κυκλοφορικές, ενδοκρινικές ή άλλες παθήσεις. Σε αυτές τις περιπτώσεις συνιστάται γραπτή συναίνεση του αρμόδιου ιατρού που να επιτρέπει την συμμετοχή.</p>
<p>Όλες οι πληροφορίες, γνώσεις, ασκήσεις και εκπαιδευτικές δραστηριότητες της Σχολής, σε οποιαδήποτε μορφή, έχουν αποκλειστικά ενημερωτικό και εκπαιδευτικό χαρακτήρα και δεν αποτελούν ιατρική ή θεραπευτική συμβουλή ούτε υποκαθιστούν την ενδεδειγμένη ιατρική αγωγή. Η απόφαση συμμετοχής ή εφαρμογής οποιασδήποτε πρακτικής εναπόκειται στην προσωπική ευθύνη του συμμετέχοντα.</p>`,
      },
      {
        id: 'symperifora',
        title: '2. Συμπεριφορά και ακαδημαϊκό ήθος',
        html: `<p>Η ΑΘΕΝΟΑ Α.Μ.Κ.Ε λειτουργεί με βάση τις αρχές του σεβασμού, της ευγένειας και της ευπρέπειας προς όλους τους διδάσκοντες και συμμετέχοντες.</p>
<p>Δεν γίνονται αποδεκτές παράνομες, υβριστικές, απειλητικές, συκοφαντικές, παρενοχλητικές ή προσβλητικές συμπεριφορές, ούτε οποιαδήποτε μορφή εθνικών, φυλετικών ή άλλων διακρίσεων. Απαγορεύονται επίσης η παραβίαση πνευματικών δικαιωμάτων, η υποβολή ψευδών στοιχείων και η προσποίηση ταυτότητας άλλου προσώπου.</p>
<p>Σε περίπτωση παραβίασης των παραπάνω, η Σχολή διατηρεί το δικαίωμα αναστολής ή διακοπής της συμμετοχής, σύμφωνα με την ισχύουσα νομοθεσία.</p>`,
      },
      {
        id: 'pnevmatiki-idioktisia',
        title: '3. Πνευματική ιδιοκτησία',
        html: `<p>Το εκπαιδευτικό υλικό όλων των διαλέξεων, παρουσιάσεων, μαθημάτων και κειμένων αποτελεί πνευματική ιδιοκτησία της Δρ. Αθηνάς Δέσποινας Πόταρη και προστατεύεται από την ισχύουσα νομοθεσία.</p>
<p>Παρέχεται αποκλειστικά για προσωπική εκπαιδευτική χρήση. Απαγορεύεται η αντιγραφή, αναπαραγωγή, αποθήκευση, αναδημοσίευση, πώληση, διανομή, μετάδοση ή τροποποίησή του, εν όλω ή εν μέρει, χωρίς προηγούμενη έγγραφη άδεια των δικαιούχων. Κάθε παραβίαση επισύρει τις προβλεπόμενες από τον νόμο αστικές και ποινικές κυρώσεις.</p>`,
      },
      {
        id: 'katagrafi',
        title: '4. Διαδικτυακά μαθήματα: Καταγραφή εικόνας και ήχου',
        html: `<p>Τα διαδικτυακά μαθήματα που πραγματοποιούνται μέσω Zoom ενδέχεται να καταγράφονται σε εικόνα και ήχο, με σκοπό την διάθεση του εκπαιδευτικού υλικού στους εγγεγραμμένους σπουδαστές για μεταγενέστερη παρακολούθηση.</p>
<p>Σε περίπτωση ενεργοποίησης της κάμερας ή/και του μικροφώνου, ενδέχεται να καταγραφούν η εικόνα, η φωνή, οι ερωτήσεις και οι παρεμβάσεις των συμμετεχόντων. Η καταγραφή και χρήση της εικόνας και της φωνής τους πραγματοποιείται κατόπιν προηγούμενης ενημέρωσης και κατάλληλης συγκατάθεσης. Παρέχεται η δυνατότητα παρακολούθησης με απενεργοποιημένη κάμερα και μικρόφωνο, ώστε να μην περιλαμβάνονται στην καταγραφή.</p>
<p>Η ΑΘΕΝΟΑ Α.Μ.Κ.Ε μεριμνά για την ασφαλή διαχείριση και προστασία των προσωπικών δεδομένων, σύμφωνα με την ισχύουσα νομοθεσία και την <a href="#aporrito">Πολιτική Προστασίας Προσωπικών Δεδομένων</a> της Σχολής (ενότητα 8).</p>`,
      },
      {
        id: 'pliromes',
        title: '5. Ηλεκτρονικές πληρωμές και δίδακτρα',
        html: `<p>Η καταβολή των διδάκτρων πραγματοποιείται μέσω της επίσημης ιστοσελίδας της ΑΘΕΝΟΑ Α.Μ.Κ.Ε, με τραπεζική κάρτα και μέσω ασφαλούς συστήματος ηλεκτρονικών πληρωμών.</p>
<p>Ο σπουδαστής επιλέγει κατά την εγγραφή του έναν από τους διαθέσιμους τρόπους εξόφλησης:</p>
<ul>
<li><strong>Εφάπαξ εξόφληση:</strong> Καταβολή του συνολικού ποσού κατά την ολοκλήρωση της εγγραφής.</li>
<li><strong>Μηνιαία εξόφληση:</strong> Αυτόματη επαναλαμβανόμενη χρέωση της δηλωμένης τραπεζικής κάρτας, με την πρώτη πληρωμή κατά την εγγραφή και τις επόμενες στις προκαθορισμένες ημερομηνίες, μέχρι την ολοκλήρωση των συμφωνημένων καταβολών.</li>
</ul>
<p>Με την επιλογή της μηνιαίας εξόφλησης, ο σπουδαστής παρέχει ρητή εξουσιοδότηση για τις επαναλαμβανόμενες χρεώσεις, έχοντας προηγουμένως ενημερωθεί για το συνολικό κόστος, τον αριθμό, το ύψος και τις ημερομηνίες των δόσεων.</p>
<p>Οι πληρωμές διεκπεραιώνονται μέσω συνεργαζόμενου παρόχου ηλεκτρονικών πληρωμών, ο οποίος διαχειρίζεται με ασφαλή τρόπο τα στοιχεία της κάρτας. Σε περίπτωση αποτυχίας χρέωσης για τραπεζικό ή τεχνικό λόγο, ο σπουδαστής ενημερώνεται και οφείλει να τακτοποιήσει την οφειλή του σε επικοινωνία με την Σχολή. Η ακύρωση ή αντικατάσταση της κάρτας δεν αναιρεί τις συμφωνημένες οικονομικές υποχρεώσεις.</p>`,
      },
      {
        id: 'akyroseis',
        title: '6. Σημαντική σημείωση: Ακυρώσεις και επιστροφές χρημάτων',
        html: `<p><strong>Παρακαλούμε διαβάστε προσεκτικά.</strong></p>
<p>Οι μηνιαίες δόσεις παρέχονται ως διευκόλυνση εξόφλησης των διδάκτρων και δεν αποτελούν αυτοτελή μηνιαία συνδρομή. Με την εγγραφή του σε έναν Κύκλο Μαθημάτων, ο σπουδαστής αποδέχεται την υποχρέωση εξόφλησης των συμφωνηθέντων διδάκτρων, σύμφωνα με τον επιλεγμένο τρόπο πληρωμής (εφάπαξ ή μηνιαίως).</p>
<p><strong>Δικαίωμα υπαναχώρησης 14 ημερών.</strong> Καθώς η εγγραφή γίνεται μέσω διαδικτύου, ο σπουδαστής έχει δικαίωμα να υπαναχωρήσει από την εγγραφή του εντός δεκατεσσάρων (14) ημερών από την ολοκλήρωσή της, χωρίς να αναφέρει λόγο, ενημερώνοντας εγγράφως την Σχολή στο ${mail}. Τα ποσά που έχουν καταβληθεί επιστρέφονται εντός 14 ημερών από την λήψη της δήλωσης, με τον ίδιο τρόπο πληρωμής. Εάν ο σπουδαστής έχει ζητήσει να ξεκινήσει η παρακολούθηση μέσα σε αυτές τις 14 ημέρες (για παράδειγμα, όταν εγγράφεται αφού έχουν αρχίσει τα μαθήματα ή λίγο πριν την έναρξή τους), καταβάλλει ποσό ανάλογο με τα μαθήματα που έχουν πραγματοποιηθεί ή του έχουν διατεθεί έως την υπαναχώρηση, και το υπόλοιπο του επιστρέφεται.</p>
<p>Μετά την πάροδο των 14 ημερών, για ακυρώσεις συμμετοχής ισχύουν οι ακόλουθοι όροι:</p>
<ul>
<li><strong>Μετά την έναρξη των μαθημάτων:</strong> Δεν προβλέπεται επιστροφή προκαταβολής ή άλλου ποσού που έχει ήδη καταβληθεί. Σε περίπτωση αποχώρησης εντός του πρώτου τετραμήνου, ο σπουδαστής αναλαμβάνει την υποχρέωση εξόφλησης του πρώτου τετραμήνου σπουδών (Νοέμβριος 2026 – Φεβρουάριος 2027).</li>
<li><strong>Μετά την ολοκλήρωση του πρώτου τετραμήνου:</strong> Ο σπουδαστής αναλαμβάνει την υποχρέωση εξόφλησης όλων των επιλεγμένων διδάκτρων.</li>
</ul>
<p>Οι ίδιοι όροι ισχύουν και για την ετήσια συνδρομή Μέλους, με πρώτο τετράμηνο τους τέσσερις πρώτους μήνες της συνδρομής.</p>
<p>Σε έκτακτες περιπτώσεις, ο σπουδαστής οφείλει να επικοινωνήσει εγγράφως με την Σχολή (${mail}) για οποιοδήποτε αίτημα αλλαγής ή ακύρωσης της συμμετοχής του.</p>
<p>Οι παραπάνω οικονομικοί όροι εφαρμόζονται με την επιφύλαξη των υποχρεωτικών διατάξεων της ισχύουσας νομοθεσίας περί προστασίας του καταναλωτή.</p>`,
      },
      {
        id: 'tropopoiisi',
        title: '7. Τροποποίηση ή διακοπή υπηρεσιών',
        html: `<p>Η ΑΘΕΝΟΑ Α.Μ.Κ.Ε διατηρεί το δικαίωμα τροποποίησης ή προσωρινής ή οριστικής διακοπής μέρους ή του συνόλου των υπηρεσιών της, ιδίως σε περιπτώσεις παραβίασης των παρόντων όρων από χρήστες, μέλη ή συμμετέχοντες.</p>
<p>Σε περίπτωση διακοπής ή μη ολοκλήρωσης προγράμματος λόγω παραβίασης των όρων συμμετοχής, η Σχολή διατηρεί τα νόμιμα δικαιώματά της, με την επιφύλαξη των δικαιωμάτων των συμμετεχόντων που προβλέπονται από την ισχύουσα νομοθεσία.</p>
<p>Με την ολοκλήρωση της εγγραφής, ο σπουδαστής δηλώνει ότι έχει λάβει γνώση των παρόντων όρων και αποδέχεται τις διατάξεις που εφαρμόζονται νόμιμα στην συμμετοχή του.</p>`,
      },
      {
        id: 'aporrito',
        title: '8. Πολιτική Απορρήτου & Προστασίας Προσωπικών Δεδομένων (GDPR)',
        html: `<p>Η ΑΘΕΝΟΑ Α.Μ.Κ.Ε σέβεται και προστατεύει την ιδιωτικότητα των επισκεπτών και των σπουδαστών της, σύμφωνα με τον Γενικό Κανονισμό Προστασίας Δεδομένων (ΕΕ 2016/679, GDPR) και την ισχύουσα νομοθεσία.</p>
<h3>Υπεύθυνος επεξεργασίας</h3>
<p>Υπεύθυνη για τα προσωπικά σας δεδομένα είναι η ΑΘΕΝΟΑ Αστική Μη Κερδοσκοπική Εταιρεία. Για κάθε θέμα που αφορά τα δεδομένα σας, γράψτε μας στο ${mail} ή καλέστε στο ${tel}.</p>
<h3>Ποια δεδομένα συλλέγουμε</h3>
<p>Κατά την επικοινωνία ή την εγγραφή σας στις εκπαιδευτικές δραστηριότητες της ΑΘΕΝΟΑ Α.Μ.Κ.Ε συλλέγουμε τα απαραίτητα προσωπικά στοιχεία, τα οποία χρησιμοποιούνται αποκλειστικά για την επικοινωνία μαζί σας, την διαχείριση των εγγραφών, την παροχή των εκπαιδευτικών υπηρεσιών, την ενημέρωσή σας σχετικά με τα μαθήματα και την διεκπεραίωση των οικονομικών συναλλαγών. Αναλυτικά:</p>
<ul>
<li><strong>Εγγραφή:</strong> όνομα, επώνυμο, email, τηλέφωνο, και προαιρετικά διεύθυνση και πώς μας βρήκατε· το ονοματεπώνυμο για την Βεβαίωση Παρακολούθησης· ο Κύκλος ή η συνδρομή, τα δίδακτρα, ο τρόπος πληρωμής και η γλώσσα σας.</li>
<li><strong>Πληρωμές:</strong> οι πληρωμές με κάρτα γίνονται από τον πάροχο πληρωμών Stripe· η Σχολή δεν βλέπει ούτε αποθηκεύει τον αριθμό της κάρτας σας. Λαμβάνουμε το όνομα, το email, το ποσό και την κατάσταση κάθε πληρωμής. Για τραπεζική κατάθεση, το αποδεικτικό που μας στέλνετε.</li>
<li><strong>Μαθήματα:</strong> η σύνδεσή σας στην Ακαδημία με το email σας και κωδικό μιας χρήσης· η συμμετοχή σας στα μαθήματα μέσω Zoom και οι καταγραφές, όπως περιγράφονται στην <a href="#katagrafi">ενότητα 4</a>.</li>
<li><strong>Επικοινωνία και ενημερωτικό δελτίο:</strong> τα μηνύματα που μας στέλνετε· το email και η γλώσσα σας για το ενημερωτικό δελτίο.</li>
<li><strong>Επισκέψεις στον ιστότοπο:</strong> ο ιστότοπος δεν χρησιμοποιεί cookies. Μετράμε τις επισκέψεις χωρίς να σας αναγνωρίζουμε: ποιες σελίδες διαβάζονται, από πού έρχονται οι επισκέπτες, την χώρα (από την ζώνη ώρας της συσκευής) και το είδος της συσκευής. Η διεύθυνση IP σας δεν αποθηκεύεται· κάθε επισκέπτης μετριέται με έναν κωδικό που αλλάζει κάθε ημέρα. Στον περιηγητή σας κρατιούνται μόνο οι επιλογές σας (γλώσσα, ημέρα ή νύχτα, ήχος).</li>
</ul>
<h3>Νομική βάση</h3>
<ul>
<li><strong>Εκτέλεση της σύμβασης</strong> (άρθρο 6 παρ. 1 β΄ GDPR): η εγγραφή, τα μαθήματα, η Βεβαίωση Παρακολούθησης Σπουδών και οι πληρωμές.</li>
<li><strong>Νόμιμη υποχρέωση</strong> (άρθρο 6 παρ. 1 γ΄): τα φορολογικά και λογιστικά αρχεία.</li>
<li><strong>Συγκατάθεση</strong> (άρθρο 6 παρ. 1 α΄): η καταγραφή της εικόνας και της φωνής σας όταν ανοίγετε κάμερα ή μικρόφωνο, και το ενημερωτικό δελτίο όταν εγγράφεστε μόνο σε αυτό ή σε λίστα αναμονής. Μπορείτε να ανακαλέσετε την συγκατάθεσή σας όποτε θέλετε.</li>
<li><strong>Έννομο συμφέρον</strong> (άρθρο 6 παρ. 1 στ΄): τα στατιστικά επισκέψεων χωρίς αναγνώριση, η ασφάλεια του ιστοτόπου, και η ενημέρωση των σπουδαστών μας για τα μαθήματα της Ακαδημίας, με σύνδεσμο διαγραφής σε κάθε email.</li>
</ul>
<h3>Με ποιους μοιραζόμαστε τα δεδομένα</h3>
<p>Δεν πωλούμε τα δεδομένα σας και δεν τα μοιραζόμαστε για διαφήμιση. Τα επεξεργάζονται για λογαριασμό μας, και μόνο για τους παραπάνω σκοπούς, οι πάροχοι που χρησιμοποιούμε: Stripe (πληρωμές), Zoom (μαθήματα), Supabase (βάση δεδομένων, με διακομιστές στην Φρανκφούρτη), Resend (αποστολή email), GitHub (φιλοξενία του ιστοτόπου) και ο πάροχος του ηλεκτρονικού μας ταχυδρομείου. Δεδομένα δίνονται σε δημόσιες αρχές μόνο όταν το απαιτεί ο νόμος.</p>
<p>Ορισμένοι πάροχοι (όπως η Stripe, το Zoom και το GitHub) έχουν έδρα εκτός του Ευρωπαϊκού Οικονομικού Χώρου. Οι διαβιβάσεις αυτές γίνονται με τις εγγυήσεις του GDPR: απόφαση επάρκειας της Ευρωπαϊκής Επιτροπής (EU-US Data Privacy Framework) ή Τυποποιημένες Συμβατικές Ρήτρες.</p>
<h3>Ασφάλεια και διατήρηση δεδομένων</h3>
<p>Λαμβάνουμε τα κατάλληλα τεχνικά και οργανωτικά μέτρα για την ασφαλή αποθήκευση και προστασία των προσωπικών σας δεδομένων. Τα δεδομένα διατηρούνται μόνο για όσο χρονικό διάστημα απαιτείται για την εξυπηρέτηση των σκοπών για τους οποίους συλλέχθηκαν και την εκπλήρωση των νόμιμων υποχρεώσεών μας:</p>
<ul>
<li>τα στοιχεία εγγραφών και πληρωμών, για όσο ορίζει η φορολογική νομοθεσία·</li>
<li>το email σας στο ενημερωτικό δελτίο, έως ότου διαγραφείτε·</li>
<li>οι καταγραφές των μαθημάτων, για όσο διάστημα το υλικό διατίθεται στους σπουδαστές·</li>
<li>τα μηνύματά σας, για όσο χρειάζεται για να σας απαντήσουμε και να σας εξυπηρετήσουμε.</li>
</ul>
<h3>Τα δικαιώματά σας</h3>
<p>Έχετε δικαίωμα πρόσβασης στα δεδομένα σας, διόρθωσης, διαγραφής, περιορισμού της επεξεργασίας, φορητότητας και εναντίωσης, καθώς και ανάκλησης της συγκατάθεσής σας όποτε θέλετε. Για να ασκήσετε οποιοδήποτε από αυτά, γράψτε μας στο ${mail}· απαντάμε εντός ενός μηνός. Από το ενημερωτικό δελτίο μπορείτε να διαγραφείτε και με τον σύνδεσμο σε κάθε email.</p>
<p>Αν θεωρείτε ότι η επεξεργασία των δεδομένων σας παραβιάζει τον νόμο, έχετε δικαίωμα να υποβάλετε καταγγελία στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (<a href="https://www.dpa.gr" rel="noopener">www.dpa.gr</a>).</p>
<h3>Αλλαγές</h3>
<p>Η Πολιτική αυτή μπορεί να ενημερώνεται. Η ισχύουσα μορφή της βρίσκεται πάντα σε αυτή την σελίδα. Τελευταία ενημέρωση: 5 Δεκεμβρίου 2026.</p>`,
      },
    ],
  },
  en: {
    kicker: 'ATHENOA Non-Profit Law Company',
    title: 'Terms and Conditions of Participation',
    description: 'The terms and conditions for taking part in the lessons, seminars and Cycles of Studies of the ATHENOA Academy.',
    note: 'This is a translation. The Greek text prevails.',
    intro:
      'Taking part in the lessons, seminars and Cycles of Studies of ATHENOA Non-Profit Law Company requires acceptance of the following terms and conditions.',
    sections: [
      {
        id: 'ygeia',
        title: '1. Health and personal responsibility',
        html: `<p>Engaging with spirituality and taking part in meditative or energy exercises may not be advisable for people with serious mental, neurological, circulatory, endocrine or other conditions. In such cases, written consent from the treating doctor permitting participation is recommended.</p>
<p>All information, knowledge, exercises and educational activities of the School, in any form, are solely informative and educational. They are not medical or therapeutic advice and do not replace appropriate medical treatment. The decision to take part in, or to apply, any practice rests with the personal responsibility of the participant.</p>`,
      },
      {
        id: 'symperifora',
        title: '2. Conduct and academic ethos',
        html: `<p>ATHENOA operates on the principles of respect, courtesy and decorum towards all teachers and participants.</p>
<p>Unlawful, abusive, threatening, defamatory, harassing or offensive behaviour is not accepted, nor is any form of national, racial or other discrimination. Infringing intellectual property rights, giving false details and impersonating another person are also prohibited.</p>
<p>If any of the above is breached, the School reserves the right to suspend or end participation, in accordance with the law in force.</p>`,
      },
      {
        id: 'pnevmatiki-idioktisia',
        title: '3. Intellectual property',
        html: `<p>The educational material of all lectures, presentations, lessons and texts is the intellectual property of Dr Athena Despina Potari and is protected by the law in force.</p>
<p>It is provided solely for personal educational use. Copying, reproducing, storing, republishing, selling, distributing, transmitting or modifying it, in whole or in part, without the prior written permission of the rights holders is prohibited. Any infringement carries the civil and criminal penalties provided by law.</p>`,
      },
      {
        id: 'katagrafi',
        title: '4. Online lessons: Recording of image and sound',
        html: `<p>Online lessons held on Zoom may be recorded in image and sound, so that the educational material can be made available to registered students for later viewing.</p>
<p>If a participant turns on their camera and/or microphone, their image, voice, questions and contributions may be recorded. Their image and voice are recorded and used after prior notice and with appropriate consent. Lessons can be followed with the camera and microphone turned off, so that the participant is not included in the recording.</p>
<p>ATHENOA ensures the secure handling and protection of personal data, in accordance with the law in force and the School's <a href="#aporrito">Personal Data Protection Policy</a> (section 8).</p>`,
      },
      {
        id: 'pliromes',
        title: '5. Online payments and tuition',
        html: `<p>Tuition is paid through the official website of ATHENOA, by bank card, through a secure online payment system.</p>
<p>On registering, the student chooses one of the available ways to pay:</p>
<ul>
<li><strong>In full:</strong> the whole amount is paid when the registration is completed.</li>
<li><strong>Monthly:</strong> an automatic recurring charge to the card given, with the first payment on registering and the following ones on set dates, until the agreed payments are complete.</li>
</ul>
<p>By choosing to pay monthly, the student gives explicit authorisation for the recurring charges, having first been informed of the total cost and of the number, amount and dates of the instalments.</p>
<p>Payments are processed by a partner online payment provider, which handles card details securely. If a charge fails for a banking or technical reason, the student is informed and must settle the amount due in contact with the School. Cancelling or replacing the card does not cancel the agreed financial obligations.</p>`,
      },
      {
        id: 'akyroseis',
        title: '6. Important note: Cancellations and refunds',
        html: `<p><strong>Please read carefully.</strong></p>
<p>The monthly instalments are offered to make paying the tuition easier and are not a standalone monthly subscription. By registering for a Cycle of Lessons, the student accepts the obligation to pay the agreed tuition, according to the chosen way of paying (in full or monthly).</p>
<p><strong>14-day right of withdrawal.</strong> As registration is made online, the student has the right to withdraw from their registration within fourteen (14) days of completing it, without giving a reason, by writing to the School at ${mail}. Amounts paid are refunded within 14 days of receiving the notice, by the same means of payment. If the student asked for their studies to begin within those 14 days (for example, by registering after the lessons have begun or shortly before they begin), they pay an amount in proportion to the lessons held or made available to them up to the withdrawal, and the rest is refunded.</p>
<p>After the 14 days, the following terms apply to cancellations of participation:</p>
<ul>
<li><strong>After the lessons have begun:</strong> no deposit or other amount already paid is refunded. A student who leaves within the first four months undertakes to pay for the first four months of study (November 2026 to February 2027).</li>
<li><strong>After the first four months:</strong> the student undertakes to pay the whole of the chosen tuition.</li>
</ul>
<p>The same terms apply to the yearly membership, the first four months being the first four months of the membership.</p>
<p>In exceptional cases, the student must write to the School (${mail}) with any request to change or cancel their participation.</p>
<p>The financial terms above apply without prejudice to the mandatory provisions of consumer protection law in force.</p>`,
      },
      {
        id: 'tropopoiisi',
        title: '7. Changes to or suspension of services',
        html: `<p>ATHENOA reserves the right to change, or to suspend temporarily or permanently, part or all of its services, in particular where these terms are breached by users, members or participants.</p>
<p>If a programme is stopped or not completed because the terms of participation were breached, the School keeps its legal rights, without prejudice to the participants' rights under the law in force.</p>
<p>By completing their registration, the student declares that they have read these terms and accept the provisions that lawfully apply to their participation.</p>`,
      },
      {
        id: 'aporrito',
        title: '8. Privacy & Personal Data Protection Policy (GDPR)',
        html: `<p>ATHENOA respects and protects the privacy of its visitors and students, in accordance with the General Data Protection Regulation (EU 2016/679, GDPR) and the law in force.</p>
<h3>Data controller</h3>
<p>The controller of your personal data is ATHENOA Non-Profit Law Company. For anything to do with your data, write to us at ${mail} or call ${tel}.</p>
<h3>What data we collect</h3>
<p>When you contact us or register for ATHENOA's educational activities, we collect the personal details needed. They are used only to contact you, manage registrations, provide the educational services, keep you informed about the lessons and process payments. In detail:</p>
<ul>
<li><strong>Registration:</strong> first name, last name, email, phone, and optionally your address and how you found us; the full name for the Certificate of Attendance; the Cycle or membership, the tuition, the way of paying and your language.</li>
<li><strong>Payments:</strong> card payments are made through the payment provider Stripe; the School never sees or stores your card number. We receive the name, email, amount and status of each payment. For bank transfers, the receipt you send us.</li>
<li><strong>Lessons:</strong> your sign-in to the Academy with your email and a one-time code; your participation in the Zoom lessons and the recordings, as described in <a href="#katagrafi">section 4</a>.</li>
<li><strong>Contact and newsletter:</strong> the messages you send us; your email and language for the newsletter.</li>
<li><strong>Website visits:</strong> the website uses no cookies. We count visits without recognising anyone: which pages are read, where visitors come from, the country (from the device's time zone) and the kind of device. Your IP address is not stored; each visitor is counted with a code that changes every day. Your browser keeps only your choices (language, day or night, sound).</li>
</ul>
<h3>Legal basis</h3>
<ul>
<li><strong>Performance of the contract</strong> (Article 6(1)(b) GDPR): registration, lessons, the Certificate of Attendance and payments.</li>
<li><strong>Legal obligation</strong> (Article 6(1)(c)): tax and accounting records.</li>
<li><strong>Consent</strong> (Article 6(1)(a)): recording your image and voice when you turn on your camera or microphone, and the newsletter when you sign up only to it or to a waiting list. You can withdraw your consent at any time.</li>
<li><strong>Legitimate interest</strong> (Article 6(1)(f)): visit statistics without identification, the security of the website, and keeping our students informed about the Academy's lessons, with an unsubscribe link in every email.</li>
</ul>
<h3>Who we share data with</h3>
<p>We do not sell your data or share it for advertising. It is processed on our behalf, and only for the purposes above, by the providers we use: Stripe (payments), Zoom (lessons), Supabase (database, with servers in Frankfurt), Resend (sending email), GitHub (website hosting) and our email provider. Data is given to public authorities only when the law requires it.</p>
<p>Some providers (such as Stripe, Zoom and GitHub) are based outside the European Economic Area. These transfers are made with the safeguards of the GDPR: an adequacy decision of the European Commission (the EU-US Data Privacy Framework) or Standard Contractual Clauses.</p>
<h3>Security and retention</h3>
<p>We take appropriate technical and organisational measures to store and protect your personal data securely. Data is kept only for as long as needed for the purposes for which it was collected and to meet our legal obligations:</p>
<ul>
<li>registration and payment records, for as long as tax law requires;</li>
<li>your email on the newsletter, until you unsubscribe;</li>
<li>lesson recordings, for as long as the material is available to students;</li>
<li>your messages, for as long as needed to answer and help you.</li>
</ul>
<h3>Your rights</h3>
<p>You have the right to access your data, to have it corrected or erased, to restrict its processing, to data portability and to object, and to withdraw your consent at any time. To exercise any of these, write to us at ${mail}; we reply within one month. You can also leave the newsletter with the link in every email.</p>
<p>If you believe the processing of your data breaks the law, you have the right to complain to the Hellenic Data Protection Authority (<a href="https://www.dpa.gr" rel="noopener">www.dpa.gr</a>).</p>
<h3>Changes</h3>
<p>This Policy may be updated. Its current version is always on this page. Last updated: 5 December 2026.</p>`,
      },
    ],
  },
};

export const faq: Record<MainLocale, { title: string; description: string; kicker: string; more: string; all: { label: string; href: string }; items: FaqItem[] }> = {
  el: {
    kicker: 'Ακαδημία ΑΘΕΝΟΑ',
    title: 'Συχνές Ερωτήσεις',
    description: 'Απαντήσεις για τα ζωντανά μαθήματα, τα δίδακτρα, τις δόσεις, τις ακυρώσεις, τις υποτροφίες και την συνδρομή Μέλους της Ακαδημίας ΑΘΕΝΟΑ.',
    all: { label: 'Όλες οι Συχνές Ερωτήσεις', href: '/faq/' },
    more: `Δεν βρήκατε την απάντηση; Γράψτε μας στο ${mail} ή καλέστε μας στο ${tel}.`,
    items: [
      {
        q: 'Πώς γίνονται τα μαθήματα;',
        on: ['course', 'membership'],
        a: '<p>Ζωντανά, διαδικτυακά μέσω Zoom, στα Ελληνικά και σε ώρα Ελλάδος. Κάθε μάθημα διαρκεί 2 ώρες. Η ημέρα και η ώρα κάθε Κύκλου γράφονται στην <a href="/courses/">σελίδα του</a>.</p>',
      },
      {
        q: 'Τι γίνεται αν δεν μπορώ να παρακολουθήσω ζωντανά;',
        on: ['course', 'membership'],
        a: '<p>Μετά από κάθε ζωντανό μάθημα λαμβάνετε συνδέσμους για να το παρακολουθήσετε όποτε θέλετε, σε βίντεο και σε ηχητικό (mp3).</p>',
      },
      {
        q: 'Μπορώ να εγγραφώ αφού έχει ξεκινήσει ένας Κύκλος;',
        on: ['course'],
        a: '<p>Ναι. Όλα τα μαθήματα καταγράφονται, οπότε μπορείτε να εγγραφείτε και αφού έχει ξεκινήσει ένας Κύκλος και να παρακολουθήσετε όσα μαθήματα έχουν ήδη γίνει.</p>',
      },
      {
        q: 'Χρειάζονται γνώσεις Φιλοσοφίας ή Αρχαίων Ελληνικών;',
        on: ['course', 'membership'],
        a: '<p>Όχι. Δεν χρειάζονται προηγούμενες γνώσεις Φιλοσοφίας ή Αρχαίων Ελληνικών.</p>',
      },
      {
        q: 'Για πόσο καιρό έχω πρόσβαση στα μαθήματα;',
        on: ['course'],
        a: '<p>Για ένα έτος, σε όλα τα βίντεο των μαθημάτων και στο μαθησιακό υλικό του Κύκλου.</p>',
      },
      {
        q: 'Θα φαίνομαι στις καταγραφές;',
        on: ['course', 'membership'],
        a: '<p>Μόνο αν ανοίξετε την κάμερα ή το μικρόφωνό σας. Μπορείτε να παρακολουθείτε με απενεργοποιημένη κάμερα και μικρόφωνο, ώστε να μην περιλαμβάνεστε στην καταγραφή (<a href="/terms/#katagrafi">Όροι, ενότητα 4</a>).</p>',
      },
      {
        q: 'Ποια είναι η διαφορά ανάμεσα στα Κανονικά Δίδακτρα και τα Δίδακτρα Αγάπης;',
        on: ['course', 'membership'],
        a: '<p>Τα Δίδακτρα Αγάπης και Γενναιοδωρίας περιλαμβάνουν τα βασικά δίδακτρα και μια χορηγία για συμμαθητές που την χρειάζονται: έτσι η Ακαδημία προσφέρει υποτροφίες. Στους Κύκλους Σπουδών περιλαμβάνουν και μια προαιρετική ατομική συνεδρία με την Αθηνά για τις απορίες σας.</p>',
      },
      {
        q: 'Μπορώ να πληρώσω σε δόσεις;',
        on: ['course', 'membership'],
        a: '<p>Ναι, με κάρτα: σε 8 μηνιαίες δόσεις για τους Κύκλους Σπουδών και σε 12 για την συνδρομή Μέλους. Η κάρτα χρεώνεται αυτόματα κάθε μήνα και οι χρεώσεις σταματούν μόνες τους μετά την τελευταία δόση.</p><p>Οι δόσεις είναι διευκόλυνση και όχι μηνιαία συνδρομή: με την εγγραφή αναλαμβάνετε την εξόφληση ολόκληρου του ποσού. Όπου αναγράφεται, η προπληρωμή του έτους έχει έκπτωση 10%.</p>',
      },
      {
        q: 'Μπορώ να πληρώσω με τραπεζική κατάθεση;',
        on: ['course', 'membership'],
        a: `<p>Ναι, εφάπαξ. Επιλέξτε «Με κατάθεση σε Τραπεζικό Λογαριασμό» στην φόρμα εγγραφής: θα δείτε τον λογαριασμό της Ακαδημίας. Μετά την κατάθεση στείλτε το αποδεικτικό στο ${mail}. Αν είστε σε άλλη τράπεζα, επιλέξτε τα έξοδα αποστολής να επιβαρύνουν τον αποστολέα.</p>`,
      },
      {
        q: 'Μπορώ να ακυρώσω την εγγραφή μου;',
        on: ['course', 'membership'],
        a: `<p>Μέσα σε 14 ημέρες από την εγγραφή σας μπορείτε να υπαναχωρήσετε χωρίς να αναφέρετε λόγο, με ένα email στο ${mail}. Σας επιστρέφουμε ό,τι έχετε πληρώσει· αν έχουν ήδη γίνει μαθήματα, κρατείται μόνο το ποσό που τους αναλογεί.</p><p>Μετά τις 14 ημέρες, το ίδιο ισχύει για τους Κύκλους Σπουδών και για τα Μέλη: δεν επιστρέφεται ποσό που έχει ήδη καταβληθεί, και όποιος αποχωρήσει μέσα στο πρώτο τετράμηνο οφείλει μόνο το πρώτο τετράμηνο (για τα Μέλη, τους τέσσερις πρώτους μήνες της συνδρομής)· μετά από αυτό, ολόκληρο το ποσό. Όλοι οι όροι είναι στην <a href="/terms/#akyroseis">ενότητα 6 των Όρων</a>. Για έκτακτες περιπτώσεις, γράψτε μας.</p>`,
      },
      {
        q: 'Παρακολουθώ έναν Κύκλο και θέλω να γίνω Μέλος. Υπολογίζεται ό,τι έχω πληρώσει;',
        on: ['course', 'membership'],
        a: `<p>Ναι. Αν αλλάξετε από έναν Κύκλο σε συνδρομή Μέλους, υπολογίζεται ό,τι έχετε ήδη πληρώσει για τον Κύκλο. Γράψτε μας στο ${mail} για να κάνουμε την αλλαγή.</p>`,
      },
      {
        q: 'Υπάρχουν υποτροφίες;',
        on: ['course'],
        a: `<p>Ναι. Αρχή της Ακαδημίας είναι κανείς να μην αποκλείεται για οικονομικούς λόγους, γι' αυτό κάθε χρόνο δίνουμε έναν αριθμό υποτροφιών. Για αίτηση, γράψτε μας στο ${mail} ή καλέστε στο ${tel}.</p>`,
      },
      {
        q: 'Θα λάβω Βεβαίωση Παρακολούθησης Σπουδών;',
        on: ['course'],
        a: '<p>Ναι, Βεβαίωση Παρακολούθησης Κύκλου Σπουδών, με το ονοματεπώνυμο που μας δίνετε στην εγγραφή.</p>',
      },
      {
        q: 'Τι περιλαμβάνει η συνδρομή Μέλους;',
        a: '<p>Για ένα έτος: όλους τους ζωντανούς Κύκλους Σπουδών και τα Σεμινάρια της Ακαδημίας, την Βιβλιοθήκη Μαθημάτων, την Κοινότητα των σπουδαστών και άλλα προνόμια Μέλους. <a href="/membership/">Διαβάστε περισσότερα</a>.</p>',
      },
    ],
  },
  en: {
    kicker: 'ATHENOA Academy',
    title: 'Frequently Asked Questions',
    description: 'Answers about the live lessons, tuition, instalments, cancellations, scholarships and membership of the ATHENOA Academy.',
    all: { label: 'All the questions', href: '/en/faq/' },
    more: `Didn't find your answer? Write to us at ${mail} or call us on ${tel}.`,
    items: [
      {
        q: 'How do the lessons work?',
        on: ['course', 'membership'],
        a: '<p>Live and online on Zoom, in Greek, on Greek time. Each lesson lasts 2 hours. Each Cycle\'s day and time are on <a href="/en/courses/">its page</a>.</p>',
      },
      {
        q: "What if I can't join live?",
        on: ['course', 'membership'],
        a: '<p>After each live lesson you receive links to watch it whenever you like, as video and as audio (mp3).</p>',
      },
      {
        q: 'Can I register after a Cycle has begun?',
        on: ['course'],
        a: '<p>Yes. Every lesson is recorded, so you can register after a Cycle has begun and watch the lessons already held.</p>',
      },
      {
        q: 'Do I need to know Philosophy or Ancient Greek?',
        on: ['course', 'membership'],
        a: '<p>No. No prior knowledge of Philosophy or Ancient Greek is needed.</p>',
      },
      {
        q: 'How long do I have access to the lessons?',
        on: ['course'],
        a: '<p>For a year: all the lesson videos and the Cycle\'s study material.</p>',
      },
      {
        q: 'Will I appear in the recordings?',
        on: ['course', 'membership'],
        a: '<p>Only if you turn on your camera or microphone. You can follow with them off, so that you are not included in the recording (<a href="/en/terms/#katagrafi">Terms, section 4</a>).</p>',
      },
      {
        q: 'What is the difference between Standard Tuition and Tuition of Love?',
        on: ['course', 'membership'],
        a: '<p>Tuition of Love and Generosity includes the basic tuition and a contribution for classmates who need it: this is how the Academy offers scholarships. For the Cycles of Studies it also includes an optional one-to-one session with Athena for your questions.</p>',
      },
      {
        q: 'Can I pay in instalments?',
        on: ['course', 'membership'],
        a: '<p>Yes, by card: 8 monthly instalments for the Cycles of Studies and 12 for membership. The card is charged automatically each month, and the charges stop by themselves after the last instalment.</p><p>Instalments are a convenience, not a monthly subscription: by registering you commit to the whole amount. Where shown, paying for the year upfront gives 10% off.</p>',
      },
      {
        q: 'Can I pay by bank transfer?',
        on: ['course', 'membership'],
        a: `<p>Yes, in full. Choose "By bank transfer" in the registration form to see the Academy's account. After the transfer, send the receipt to ${mail}. If you bank elsewhere, choose for the sender to pay the transfer fees.</p>`,
      },
      {
        q: 'Can I cancel my registration?',
        on: ['course', 'membership'],
        a: `<p>Within 14 days of registering you can withdraw without giving a reason, with an email to ${mail}. We refund what you have paid; if lessons have already been held, only the amount for them is kept.</p><p>After the 14 days, the same applies to the Cycles of Studies and to members: amounts already paid are not refunded, and anyone who leaves within the first four months owes only the first four months (for members, the first four months of the membership); after that, the whole amount. All the terms are in <a href="/en/terms/#akyroseis">section 6 of the Terms</a>. For exceptional cases, write to us.</p>`,
      },
      {
        q: "I'm in a Cycle and want to become a member. Does what I've paid count?",
        on: ['course', 'membership'],
        a: `<p>Yes. If you move from a Cycle to membership, what you have already paid for the Cycle counts towards it. Write to us at ${mail} and we will make the change.</p>`,
      },
      {
        q: 'Are there scholarships?',
        on: ['course'],
        a: `<p>Yes. It is a principle of the Academy that no one is turned away for financial reasons, so every year we give a number of scholarships. To apply, write to ${mail} or call ${tel}.</p>`,
      },
      {
        q: 'Will I receive a Certificate of Attendance?',
        on: ['course'],
        a: '<p>Yes, a Certificate of Attendance for the Cycle of Studies, with the full name you give us when you register.</p>',
      },
      {
        q: 'What does membership include?',
        a: '<p>For a year: all the Academy\'s live Cycles of Studies and Seminars, the Library of Lessons, the student Community and other member benefits. <a href="/en/membership/">Read more</a>.</p>',
      },
    ],
  },
};
