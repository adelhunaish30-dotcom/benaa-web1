<?php
// assign_consultant.php
// Secure endpoint to assign a consultant to a project using prepared statements.

include_once 'config.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->project_id) && !empty($data->consultants_id)) {
    
    // تصحيح: استقبال المعرفات كنصوص لأن كلاهما varchar(50) في قاعدة البيانات
    $project_id = strval($data->project_id);
    $consultants_id = strval($data->consultants_id);

    // استعلام التحديث لحقل الربط في جدول المشاريع
    $query = "UPDATE projects SET consultants_id = ? WHERE id = ?";
    $stmt = $conn->prepare($query);

    if ($stmt) {
        // ربط المعاملين كـ strings ("ss") بدلاً من رقمي ونصي
        $stmt->bind_param("ss", $consultants_id, $project_id);
        
        if ($stmt->execute()) {
            http_response_code(200);
            echo json_encode(array("success" => true, "message" => "تم تعيين المستشار للمشروع بنجاح وتحديث قاعدة البيانات."), JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(array("success" => false, "message" => "فشل تنفيذ الاستعلام: " . $stmt->error), JSON_UNESCAPED_UNICODE);
        }
        $stmt->close();
    } else {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "خطأ في تجهيز استعلام التحديث."), JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(400);
    echo json_encode(array("success" => false, "message" => "البيانات المرسلة غير مكتملة."), JSON_UNESCAPED_UNICODE);
}
?>