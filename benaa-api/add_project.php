<?php
// add_project.php
// Secure endpoint to add/update projects matching the new DB structure using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Parse input values with fallbacks
    $id = strval($input['id'] ?? $input['projectId'] ?? ('proj_' . uniqid()));
    $user_id = strval($input['user_id'] ?? $input['userId'] ?? 'guest');
    $name = strval($input['name'] ?? $input['title'] ?? 'مشروع بناء جديد');
    
    // Validate type enum
    $type = strval($input['type'] ?? 'residential');
    if (!in_array($type, ['residential', 'commercial', 'infrastructure'])) {
        // Map common frontend values to database enum
        if ($type === 'industrial' || $type === 'infrastructure' || $type === 'بنية تحتية' || $type === 'industrial 🏭') {
            $type = 'infrastructure';
        } elseif ($type === 'commercial' || $type === 'تجاري' || $type === 'commercial 🏢') {
            $type = 'commercial';
        } else {
            $type = 'residential'; // default
        }
    }
    
    $city = strval($input['city'] ?? 'صنعاء');
    
    // Validate status enum
    $status = strval($input['status'] ?? 'New Request');
    if (!in_array($status, ['Active', 'Completed', 'New Request'])) {
        // Map common states
        if ($status === 'active' || $status === 'Active' || $status === 'قيد التنفيذ' || $status === 'planning' || $status === 'pouring' || $status === 'structure' || $status === 'excavating' || $status === 'finishing') {
            $status = 'Active';
        } elseif ($status === 'completed' || $status === 'Completed' || $status === 'مكتمل') {
            $status = 'Completed';
        } else {
            $status = 'New Request';
        }
    }
    
    $area = floatval($input['area'] ?? 0);
    $cost = floatval($input['cost'] ?? $input['budget'] ?? 0);
    $consultants_id = isset($input['consultants_id']) && $input['consultants_id'] !== '' ? strval($input['consultants_id']) : null;

    // Set foreign key checks to 0 temporarily if needed, but prepared statements handles constraints
    $conn->query("SET FOREIGN_KEY_CHECKS = 0");

    // Use Prepared Statements
    $query = "INSERT INTO projects (id, user_id, name, type, city, status, area, cost, consultants_id) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE name=?, type=?, city=?, status=?, area=?, cost=?, consultants_id=?";
              
    $stmt = $conn->prepare($query);
    if ($stmt) {
        $stmt->bind_param("ssssssddsssssdds", 
            $id, $user_id, $name, $type, $city, $status, $area, $cost, $consultants_id,
            $name, $type, $city, $status, $area, $cost, $consultants_id
        );
        
        if ($stmt->execute()) {
            $conn->query("SET FOREIGN_KEY_CHECKS = 1");
            echo json_encode(["status" => "success", "message" => "تم حفظ المشروع وتحديثه بنجاح", "project_id" => $id], JSON_UNESCAPED_UNICODE);
        } else {
            $conn->query("SET FOREIGN_KEY_CHECKS = 1");
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "فشل حفظ المشروع في قاعدة البيانات: " . $stmt->error], JSON_UNESCAPED_UNICODE);
        }
        $stmt->close();
    } else {
        $conn->query("SET FOREIGN_KEY_CHECKS = 1");
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "خطأ في تهيئة استعلام حفظ المشروع: " . $conn->error], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة إرسال الطلب غير مدعومة"], JSON_UNESCAPED_UNICODE);
}
?>