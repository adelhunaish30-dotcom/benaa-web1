<?php
// get_projects.php
// Endpoint to retrieve projects joined with consultant names.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // We join the consultants table to retrieve the consultant's name if assigned
    $sql = "SELECT p.*, c.name AS consultant_name 
            FROM projects p 
            LEFT JOIN consultants c ON p.consultants_id = c.id 
            ORDER BY p.created_at DESC";
            
    $result = $conn->query($sql);

    if ($result) {
        $projects = [];
        while ($row = $result->fetch_assoc()) {
            $projects[] = [
                "id" => $row['id'],
                "user_id" => $row['user_id'],
                "name" => $row['name'],
                "type" => $row['type'],
                "city" => $row['city'],
                "status" => $row['status'],
                "area" => floatval($row['area']),
                "cost" => floatval($row['cost']),
                "created_at" => $row['created_at'],
                "consultants_id" => $row['consultants_id'],
                "consultant_name" => $row['consultant_name']
            ];
        }

        http_response_code(200);
        echo json_encode($projects, JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "فشل جلب المشاريع من قاعدة البيانات: " . $conn->error], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مسموح بها"], JSON_UNESCAPED_UNICODE);
}
?>