<?php
// Liefert die oeffentlichen News an die CorePoint-Startseite.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://corepointgroup.net');
header('Cache-Control: no-cache');
readfile(__DIR__ . '/updates.json');
