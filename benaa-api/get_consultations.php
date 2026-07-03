<?php
// get_consultations.php
// Secure endpoint to retrieve consultation requests.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $query = "SELECT * FROM consultations ORDER BY created_at DESC";
    $result = $conn->query($query);

    $consultations = [];
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $consultations[] = [
                "id"             => $row['id'],
                "customer_name"  => $row['customer_name'],
                "customer_email" => $row['customer_email'],
                "customer_phone" => $row['customer_phone'],
                "message"        => $row['message'],
                "status"         => $row['status'],
                "created_at"     => $row['created_at']
            ];
        }
    }

    echo json_encode($consultations, JSON_UNESCAPED_UNICODE);
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method Not Allowed"], JSON_UNESCAPED_UNICODE);
}
?>
