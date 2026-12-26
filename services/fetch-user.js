import { mysql_con } from "../config/db.js";

export const fetchUser = async (username) => {
    const role = username.match(/^[a-z]{2}[0-9]{9}$/) ? 'StudentSwu' : 'EmployeeSwuActive';

    const request = await fetch(`${process.env.SWU_API_URL}/${role}/${username}`, {
        method: 'POST',
        headers: {
            'x-api-key': process.env.API_KEY,
        }
    })

    if(request.status !== 200){ // Check if response is not 200
        console.error('Failed to fetch user data from SWU API:', request.statusText);
        try{
            const [result, fields] = await mysql_con.query('SELECT * FROM `users` WHERE `buasri_id` = ?', [username]);
            mysql_con.end(); // Close the connection pool after the query
            console.log("Fetched User from local DB:", result);

            if(result.length === 0){ // If no user data is found, throw an error
                console.error('User not found in local database');
                throw new Error('User not found');
            }

            const result_sorted = result.length > 1 ? result.sort((a, b) => {
                return a.employee_status_id - b.employee_status_id;
            } ) : result;
                return {
                    buasri_id: result_sorted[0].buasri_id,
                    user_id: result_sorted[0].unique_id,
                    prename_th: '',
                    mname_th: '',
                    name_th: result_sorted[0].name_th,
                    lname_th: result_sorted[0].lname_th,
                    prename_en: '',
                    name_en: '',
                    mname_en: '',
                    lname_en: '',
                    department_th: result_sorted[0].major_th,
                    start_date: '',
                    type: role === 'StudentSwu' ? 'student' : 'employee'
                }
        }catch(err){
            console.error('Failed to fetch user data from local database:', err);
            throw new Error('Failed to fetch user data');
        }
    }

    const response = await request.json();

    if(role === 'EmployeeSwuActive'){
        const not_active_request = await fetch(`${process.env.SWU_API_URL}/EmployeeSwuNotActive/${username}`, {
            method: 'POST',
            headers: {
                'x-api-key': process.env.API_KEY,
            }
        })
        const not_active_response = await not_active_request.json();
        response.push(...not_active_response);
    }

    if(response.length === 0){ // If no user data is found, throw an error
        console.error('User not found in SWU API');
        throw new Error('User not found');
    }
 
    const user_filter = response.filter(item => item.buasri_id === username); // Filter the response to find the user with the matching buasri_id

    const user_sorted = user_filter.length > 0 ? user_filter.sort((a, b) => { // Sort by start_date in descending order
        return b.start_date - a.start_date;
    }) : user_filter;

    return {
                buasri_id: user_sorted[0].buasri_id,
                user_id: user_sorted[0].student_id || user_sorted[0].employee_id, 
                prename_th: user_sorted[0].prename_th,
                name_th: user_sorted[0].name_th, 
                mname_th: user_sorted[0].mname_th,
                lname_th: user_sorted[0].lname_th,
                prename_en: user_sorted[0].prename_en,
                name_en: user_sorted[0].name_en, 
                mname_en: user_sorted[0].mname_en,
                lname_en: user_sorted[0].lname_en,
                department_th: user_sorted[0].major_th || user_sorted[0].department_th,
                admission_date: user_sorted[0].admission_date,
                start_date: user_sorted[0].start_date,
                type: role === 'StudentSwu' ? 'student' : 'employee'
            };


    /*if(username.match(/^[a-z]{2}[0-9]{9}$/)){ // If username matches student pattern
        const request = await fetch(`${process.env.SWU_API_URL}/StudentSwu/${username}`, {
            method: 'POST',
            headers: {
                'x-api-key': process.env.API_KEY
            }
        })

        if(request.status !== 200){ // Check if response is not 200
            console.error('Failed to fetch user data from SWU API:', active_request.statusText);
            try{
                const [result, fields] = await mysql_con.query('SELECT * FROM `users` WHERE `buasri_id` = ?', [username]);
                console.log("Fetched User from local DB:", result);
                if(result.length > 0){
                    return {
                        buasri_id: result[0].buasri_id,
                        user_id: result[0].unique_id, 
                        prename_th: '',
                        mname_th: '',
                        name_th: result[0].name_th, 
                        lname_th: result[0].lname_th,
                        prename_en: '',
                        name_en: '',
                        mname_en: '',
                        lname_en: '',
                        department_th: result[0].major_th,
                        start_date: '',
                        type: 'student'
                    }
                }else{
                    throw new Error('User not found in local database');
                }
            }catch(err){
                console.error('Failed to fetch user data from local database:', err);
                throw new Error('Failed to fetch user data');
            }
        }

        const response = await request.json();

        const student_filter = response.filter(item => item.buasri_id === username);

        // If found in students
        if(student_filter.length > 0){
            return {
                buasri_id: student_filter[0].buasri_id,
                user_id: student_filter[0].student_id, 
                prename_th: student_filter[0].prename_th,
                name_th: student_filter[0].name_th, 
                mname_th: student_filter[0].mname_th,
                lname_th: student_filter[0].lname_th,
                prename_en: student_filter[0].prename_en,
                name_en: student_filter[0].name_en, 
                mname_en: student_filter[0].mname_en,
                lname_en: student_filter[0].lname_en,
                department_th: student_filter[0].major_th,
                admission_date: student_filter[0].admission_date,
                type: 'student'
            };
        }else{
            throw new Error('User not found');
        }
    }else{
        const active_request = await fetch(`${process.env.SWU_API_URL}/EmployeeSwuActive/${username}`, {
            method: 'POST',
            headers: {
                'x-api-key': process.env.API_KEY
            }
        })
        // Check if response is not 200
        if(active_request.status !== 200){
            console.error('Failed to fetch user data from SWU API:', active_request.statusText);
            try{
                const [result, fields] = await mysql_con.query('SELECT * FROM `users` WHERE `buasri_id` = ? AND `employee_status_id`="1"', [username]);
                console.log("Fetched User from local DB:", result);
                if(result.length > 0){
                    return {
                        buasri_id: result[0].buasri_id,
                        user_id: result[0].unique_id, 
                        prename_th: '',
                        mname_th: '',
                        name_th: result[0].name_th, 
                        lname_th: result[0].lname_th,
                        prename_en: '',
                        name_en: '',
                        mname_en: '',
                        lname_en: '',
                        department_th: result[0].department_th,
                        start_date: '',
                        type: 'employee'
                    }
                }else{
                    throw new Error('User not found in local database');
                }
            }catch(err){
                console.error('Failed to fetch user data from local database:', err);
                throw new Error('Failed to fetch user data');
            }
        }
        const active_response = await active_request.json();
        const active_response_filter = active_response.filter(item => item.buasri_id === username);
        // If found in active employees
        if(active_response_filter.length > 0){
            return {
                buasri_id: active_response_filter[0].buasri_id,
                user_id: active_response_filter[0].employee_id, 
                prename_th: active_response_filter[0].prename_th,
                mname_th: active_response_filter[0].mname_th,
                name_th: active_response_filter[0].name_th, 
                lname_th: active_response_filter[0].lname_th,
                prename_en: active_response_filter[0].prename_en,
                name_en: active_response_filter[0].name_en,
                mname_en: active_response_filter[0].mname_en,
                lname_en: active_response_filter[0].lname_en,
                department_th: active_response_filter[0].department_th,
                start_date: active_response_filter[0].start_date,
                type: 'employee'
            };
        }else{
            const not_active_request = await fetch(`${process.env.SWU_API_URL}/EmployeeSwuNotActive/${username}`, {
            method: 'POST',
                headers: {
                    'x-api-key': process.env.API_KEY
                }
            })
            // Check if response is not 200
            if(not_active_request.status !== 200){
                console.error('Failed to fetch user data from SWU API:', active_request.statusText);
            try{
                const [result, fields] = await mysql_con.query('SELECT * FROM `users` WHERE `buasri_id` = ? AND `employee_status_id`<>"1"', [username]);
                console.log("Fetched User from local DB:", result);
                if(result.length > 0){
                    return {
                        buasri_id: result[0].buasri_id,
                        user_id: result[0].unique_id, 
                        prename_th: '',
                        mname_th: '',
                        name_th: result[0].name_th, 
                        lname_th: result[0].lname_th,
                        prename_en: '',
                        name_en: '',
                        mname_en: '',
                        lname_en: '',
                        department_th: result[0].department_th,
                        start_date: '',
                        type: 'employee'
                    }
                }else{
                    throw new Error('User not found in local database');
                }
            }catch(err){
                console.error('Failed to fetch user data from local database:', err);
                throw new Error('Failed to fetch user data');
            }
            }
            const not_active_response = await not_active_request.json();
            const not_active_response_filter = not_active_response.filter(item => item.buasri_id === username);  
            if(not_active_response_filter.length > 0){
                const not_active_response_sorted = not_active_response_filter.sort((a, b) => {
                    return b.employee_id - a.employee_id;
                });
                return {
                    buasri_id: not_active_response_sorted[0].buasri_id,
                    user_id: not_active_response_sorted[0].employee_id, 
                    prename_th: not_active_response_sorted[0].prename_th,
                    mname_th: not_active_response_sorted[0].mname_th,
                    name_th: not_active_response_sorted[0].name_th, 
                    lname_th: not_active_response_sorted[0].lname_th, 
                    prename_en: not_active_response_sorted[0].prename_en,
                    mname_en: not_active_response_sorted[0].mname_en,
                    name_en: not_active_response_sorted[0].name_en, 
                    lname_en: not_active_response_sorted[0].lname_en,
                    department_th: not_active_response_sorted[0].department_th,
                    start_date: not_active_response_sorted[0].start_date,
                    type: 'employee'
                };
            }else{
                throw new Error('User not found');
            }
            }
        }*/       
}