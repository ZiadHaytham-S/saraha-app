export async function successHandling({res , message="Success" , status=200 , data}) {
    return res.status(status).json({message , status , data})
}