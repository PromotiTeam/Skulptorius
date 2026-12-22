<?php
/* Užklausų formos siuntimas el. paštu. Reikia hostingo su PHP 7.4+ ir veikiančia mail() funkcija. */

const GAVEJAS = 'angelasvienisas@gmail.com';   // kur ateina užklausos
const SIUNTEJAS = 'svetaine@sculpture.lt';     // turi būti jūsų domeno adresas
const MAX_FAILU = 3;
const MAX_DYDIS = 10485760;                    // 10 MB visiems failams kartu

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function baigti(bool $ok, string $klaida = '', int $kodas = 200): void {
    http_response_code($kodas);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'klaida' => $klaida], JSON_UNESCAPED_UNICODE);
    exit;
}

function laukas(string $vardas, int $ilgis, bool $eilutes = false): string {
    $v = $_POST[$vardas] ?? '';
    if (!is_string($v)) return '';
    $v = str_replace("\0", '', trim($v));
    if (!$eilutes) $v = preg_replace('/[\r\n]+/', ' ', $v);   // apsauga nuo antraščių įterpimo
    return function_exists('mb_substr') ? mb_substr($v, 0, $ilgis, 'UTF-8') : substr($v, 0, $ilgis);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') baigti(false, 'Netinkama užklausa.', 405);
if (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) baigti(false, 'Failai per dideli.', 413);

if (laukas('website', 200) !== '') baigti(true);           // robotas užpildė paslėptą lauką
if ((int)laukas('trukme', 10) < 2) baigti(false, 'Palaukite kelias sekundes ir bandykite dar kartą.', 429);

$tipas    = laukas('tipas', 20) === 'perskambinti' ? 'perskambinti' : 'uzklausa';
$vardas   = laukas('vardas', 80);
$telefonas = laukas('telefonas', 30);
$email    = laukas('email', 120);
$paslauga = laukas('paslauga', 60);
$zinute   = laukas('zinute', 3000, true);
$pasirinkta = laukas('pasirinkta', 1000);

if (!preg_match('/^[+\d][\d\s()\-]{6,18}$/', $telefonas) || strlen(preg_replace('/\D/', '', $telefonas)) < 8) baigti(false, 'Patikrinkite telefono numerį.', 422);
if ($tipas === 'uzklausa') {
    if ($vardas === '') baigti(false, 'Įrašykite vardą.', 422);
    if (laukas('sutikimas', 5) !== 'taip') baigti(false, 'Reikalingas sutikimas.', 422);
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) baigti(false, 'Patikrinkite el. pašto adresą.', 422);

/* Failai */
$leidziami = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', 'image/heic' => 'heic', 'image/heif' => 'heif', 'application/pdf' => 'pdf'];
$priedai = [];
$viso = 0;
if (!empty($_FILES['foto']['name']) && is_array($_FILES['foto']['name'])) {
    foreach ($_FILES['foto']['name'] as $i => $pavadinimas) {
        $klaida = $_FILES['foto']['error'][$i];
        if ($klaida === UPLOAD_ERR_NO_FILE) continue;
        if ($klaida === UPLOAD_ERR_INI_SIZE || $klaida === UPLOAD_ERR_FORM_SIZE) baigti(false, 'Failai per dideli.', 413);
        if ($klaida !== UPLOAD_ERR_OK) baigti(false, 'Nepavyko įkelti failo.', 400);
        $tmp = $_FILES['foto']['tmp_name'][$i];
        if (!is_uploaded_file($tmp)) baigti(false, 'Nepavyko įkelti failo.', 400);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
        if (!isset($leidziami[$mime])) baigti(false, 'Galima siųsti tik nuotraukas arba PDF.', 415);
        $viso += filesize($tmp);
        $priedai[] = [$mime, 'priedas-' . (count($priedai) + 1) . '.' . $leidziami[$mime], file_get_contents($tmp)];
        if (count($priedai) > MAX_FAILU || $viso > MAX_DYDIS) baigti(false, 'Galima siųsti iki 3 failų, kartu iki 10 MB.', 413);
    }
}

/* Ribojimas: ne daugiau kaip 6 siuntimai per 10 min. iš vieno IP */
$zyme = sys_get_temp_dir() . '/vigo_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __DIR__);
$laikai = array_filter(explode("\n", (string)@file_get_contents($zyme)), function ($t) { return (int)$t > time() - 600; });
if (count($laikai) >= 6) baigti(false, 'Per daug bandymų.', 429);
$laikai[] = time();
@file_put_contents($zyme, implode("\n", $laikai), LOCK_EX);

/* Laiškas */
$tema = $tipas === 'perskambinti' ? "Perskambinti: $telefonas ($paslauga)" : "Nauja užklausa: $vardas ($paslauga)";
$tekstas = ($tipas === 'perskambinti' ? "Lankytojas prašo perskambinti.\n\n" : "Nauja užklausa iš svetainės.\n\n")
    . ($vardas !== '' ? "Vardas: $vardas\n" : '')
    . "Telefonas: $telefonas\n"
    . ($email !== '' ? "El. paštas: $email\n" : '')
    . "Paslauga: $paslauga\n"
    . ($pasirinkta !== '' ? "Pasirinkta: $pasirinkta\n" : '')
    . ($zinute !== '' ? "\nŽinutė:\n$zinute\n" : '');

$antrastes = ['From: VIGO svetaine <' . SIUNTEJAS . '>', 'MIME-Version: 1.0'];
if ($email !== '') $antrastes[] = "Reply-To: $email";

$dalis = chunk_split(base64_encode($tekstas));
if ($priedai) {
    $riba = 'vigo-' . bin2hex(random_bytes(12));
    $antrastes[] = "Content-Type: multipart/mixed; boundary=\"$riba\"";
    $kunas = "--$riba\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n$dalis";
    foreach ($priedai as [$mime, $failas, $turinys]) {
        $kunas .= "--$riba\r\nContent-Type: $mime; name=\"$failas\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$failas\"\r\n\r\n" . chunk_split(base64_encode($turinys));
    }
    $kunas .= "--$riba--\r\n";
} else {
    $antrastes[] = 'Content-Type: text/plain; charset=UTF-8';
    $antrastes[] = 'Content-Transfer-Encoding: base64';
    $kunas = $dalis;
}

$issiusta = @mail(GAVEJAS, '=?UTF-8?B?' . base64_encode($tema) . '?=', $kunas, implode("\r\n", $antrastes));
if (!$issiusta) baigti(false, 'Laiško išsiųsti nepavyko.', 500);
baigti(true);
