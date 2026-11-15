# Vlog IT - My submission for the 2026 LSAC IT Department contest

## Login/Register System Architecture

Client hashes its own password to not send them via plaintext (I've seen too many warnings in Burp Suite to not worry about this) -> they reach the endpoint for register/login where they get hashed again and then get stored/are compared against the db value
