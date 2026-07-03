<?php
// delete_consultant.php
// Secure endpoint to delete consultants using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['id'])) {
        $id = strval($input['id']);
        
        $query = "DELETE FROM consultants WHERE id = ?";
        $stmt = $conn->prepare($query);
        if ($stmt) {
            $stmt->bind_param("s", $id);
            if ($stmt->execute()) {
                echo json_encode(["status" => "success", "message" => "تم حذف الاستشاري بنجاح"], JSON_UNESCAPED_UNICODE);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "فشل حذف الاستشاري: " . $stmt->error], JSON_UNESCAPED_UNICODE);
            }
            $stmt->close();
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "خطأ في تهيئة استعلام الحذف"], JSON_UNESCAPED_UNICODE);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "معرف الاستشاري غير محدد"], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مسموح بها"], JSON_UNESCAPED_UNICODE);
}
?>
