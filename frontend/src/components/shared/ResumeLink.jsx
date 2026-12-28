import axios from "axios";
import { toast } from "react-toastify";
import { USER_API_ENDPOINT } from "../../utils/constant";

// The API gives out a link that expires, so it is requested on each click.
const ResumeLink = ({ user }) => {
    const { resume } = user.profile;
    if (!resume) return "No resume uploaded";

    const open = async () => {
        try {
            const res = await axios.get(`${USER_API_ENDPOINT}/${user._id}/resume`);
            window.location.assign(res.data.resume.url);
        } catch (error) {
            toast.error(error.response?.data?.message ?? "The resume could not be opened");
        }
    };
    return <button type="button" onClick={open} className="text-blue-500 hover:text-blue-700">{resume.name}</button>;
};

export default ResumeLink;
