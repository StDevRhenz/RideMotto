``` bash

# RENDER AND RAILWAY backend
FEATURE: AUTH ✔

Notes:

Login ✔
RefreshToken ✔
Registration ✔
Update ✔



POST
login
/api/auth/login
Request
{
  "email": "",
  "password": ""
}
Response
200 Success - Login successful
{
    id
    name
    email
    role
    image_url
    phone
    address
    token
    refreshtoken
}
401 Unauthorized - Invalid email or password.
{
  "message": "Invalid email or password"
}
400 Bad Request - Missing email or password.
{
  "message": "Email and password are required"
}





POST
/api/auth/refresh-token
Request
refreshtoken that sent from login save it in user 
asyncstorage(mobile)
localstorage(web for admin)
{
  "refreshToken" : ""
}

response
{
  "newAccessToken" : ""
}








registration
/api/auth/register
{
  "role": "",
  "name": "",
  "email": "",
  "password": "",
  "phone": "",
  "address": ""
}


PUT
update
/api/auth/update

key: Authorization
Value: Bearer <jwt token>

fields that can be update
name, phone, address, password, email, image_url

{
  "id": "", //required
  "phone": ""
}










FEATURES: SERVICES ✔
PUT OR POST

REQUEST
/api/services/addService
ADD
{
  "user_id": 13,
  "role": "admin",
  "name": "iYut",
  "description": "HAHAHAHA",
  "price" : 12,
  "image_url" : "halo"
}

/api/services/deleteService
delete
{
  "service_id": 1
}

/api/services/updateService
update
{
  "name": ""
}

/api/services/selectServices
select
{
  //get all services
}
or
{
  id, name, 
}

