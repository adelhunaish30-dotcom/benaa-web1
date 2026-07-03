<?php
// delete_project.php
// Secure endpoint to delete projects using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['id'])) {
        $id = strval($input['id']);
        
        $query = "DELETE FROM projects WHERE id = ?";
        $stmt = $conn->prepare($query);
        if ($stmt) {
            $stmt->bind_param("s", $id);
            if ($stmt->execute()) {
                echo json_encode(["status" => "success", "message" => "تم حذف المشروع بنجاح"], JSON_UNESCAPED_UNICODE);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "فشل حذف المشروع: " . $stmt->error], JSON_UNESCAPED_UNICODE);
            }
            $stmt->close();
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "خطأ في تهيئة استعلام الحذف"], JSON_UNESCAPED_UNICODE);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "معرف المشروع غير محدد"], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مسموح بها"], JSON_UNESCAPED_UNICODE);
}
?>
