import PostShare from "../PostShare/PostShare.jsx";
import SimpleModal from "../Modal/SimpleModal.jsx";

function ShareModal({ modalOpened, setModalOpened }) {
    return (
        <SimpleModal opened={modalOpened} onClose={() => setModalOpened(false)} size="600px">
            <PostShare />
        </SimpleModal>
    );
}

export default ShareModal;
