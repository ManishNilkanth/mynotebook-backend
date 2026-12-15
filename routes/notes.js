const express = require("express");
const router = express.Router();

router.get('/',(request, response)=>{
    obj = {
        notes: "manish's notes",
        class: "about express js notes"
    };
    response.json(obj);

});

module.exports = router;