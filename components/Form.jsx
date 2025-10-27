"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import styles from "../assets/styles/form.module.css";

const Form = () => {
    const { register, handleSubmit, reset } = useForm();
    const [submitted, setSubmitted] = useState(false);
    const [formData, setFormData] = useState({});


    useEffect(() => {
        if (submitted) {
            setTimeout(() => {
                setSubmitted(false);
                reset();
            }, 3000);
        }
    }, [submitted, reset]);

    const onSubmit = (data) => {
        console.log(data);
        setFormData(data);
        setSubmitted(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const splitMessage = (message) => {
        if (!message) return [];
        const maxLength = 30; // Adjust this value based on your div width
        const lines = [];
        for (let i = 0; i < message.length; i += maxLength) {
          lines.push(message.slice(i, i + maxLength));
        }
        return lines;
      };

    return (
        <div  className={`${styles.formContainer} scroll-up`}>
            <h1>Got an Inquiry?</h1>
            <div className={styles.formContent}>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <input
                        type="text"
                        name="name"
                        placeholder="Your Name"
                        {...register("name", { required: true })}
                        onChange={handleInputChange}
                    />
                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        {...register("email", { required: true })}
                        onChange={handleInputChange}
                    />
                    <textarea
                        name="message"
                        placeholder="Type your Message"
                        {...register("message", { required: true })}
                        onChange={handleInputChange}
                    />
                    <button type="submit">Submit</button>
                </form>
                
                <div className={styles.typedWords}>
                        <h3>Verify your information</h3>
                        <div className={styles.formDataDisplay}>
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>1</p>
                                <p style={{color:'#ffffff80'}}>{'//'} see your typed response</p>
                            </div>
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>2</p>
                                <p>
                                    <span style={{color:'palevioletred'}}>const</span> formData 
                                    <span style={{color:'palevioletred'}}> = </span>
                                    <span style={{color:'yellowgreen'}}>{'{'}</span> 
                                </p>
                            </div>
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>3</p>
                                <p className={styles.formInput}>name: 
                                    <span style={{color:'gold'}}>"</span>
                                    <span style={{color:'gold'}}>{formData.name}</span>
                                    <span style={{color:'gold'}}>"</span>
                                </p>
                            </div>
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>4</p>
                                <p className={styles.formInput}>email: 
                                    <span style={{color:'gold'}}>"</span>
                                    <span style={{color:'gold'}}>{formData.email}</span>
                                    <span style={{color:'gold'}}>"</span>
                                </p>
                            </div>
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>5</p>
                                <p className={styles.formInput}>message: 
                                    <span style={{color:'gold'}}>"</span>
                                    <span style={{color:'gold'}}>{splitMessage(formData.message)[0]}</span>
                                    <span style={{color:'gold'}}>"</span>
                                </p>
                            </div>
                            {splitMessage(formData.message).slice(1).map((line, index) => (
                                <div className={styles.formData} key={index}>
                                    <p style={{color:'lightblue'}}>{6 + index}</p>
                                    <p className={styles.formInput}>
                                        <span style={{color:'gold'}}>"</span>
                                        <span style={{color:'gold'}}>{line}</span>
                                        <span style={{color:'gold'}}>"</span>
                                    </p>
                                </div>
                            ))}
                            <div className={styles.formData}>
                                <p style={{color:'lightblue'}}>{6 + splitMessage(formData.message).length - 1}</p>
                                <p style={{color:'yellowgreen'}}>{'};'}</p>
                            </div>
                        </div>
                </div>
            </div>
        </div>
    );
};

export default Form;
