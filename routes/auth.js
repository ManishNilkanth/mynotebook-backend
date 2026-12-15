const express = require("express");
const router = express.Router();
const User = require("../models/User");

router.post('/',(request, response)=>{

    const user = User(request.body);
    user.save();
    console.log(request.body);
    response.send(request.body);
});

module.exports = router;