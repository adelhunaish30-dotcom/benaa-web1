<?php
// delete_consultation.php
// Secure endpoint to delete consultations using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['id'])) {
        $id = strval($input['id']);
        
        $query = "DELETE FROM consultations WHERE id = ?";
        $stmt = $conn->prepare($query);
        if ($stmt) {
            $stmt->bind_param("s", $id);
            if ($stmt->execute()) {
                echo json_encode(["status" => "success", "message" => "تم حذف طلب الاستشارة بنجاح"], JSON_UNESCAPED_UNICODE);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "فشل حذف الاستشارة: " . $stmt->error], JSON_UNESCAPED_UNICODE);
            }
            $stmt->close();
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "خطأ في تهيئة استعلام الحذف"], JSON_UNESCAPED_UNICODE);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "معرف الاستشارة غير محدد"], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مسموح بها"], JSON_UNESCAPED_UNICODE);
}
?>
